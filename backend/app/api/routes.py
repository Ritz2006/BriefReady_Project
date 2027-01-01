import json
import hmac
import hashlib
import httpx
from fastapi import APIRouter, Depends, HTTPException, Header, Query, Request
from fastapi.responses import PlainTextResponse
from sqlalchemy.orm import Session
from sqlalchemy import select, func
from app.database import get_db
from app.models.project import Project, BriefVersion, Enquiry, WhatsAppMessage
from app.schemas.project import ProjectCreate, ProjectOut, EnquiryCreate
from app.services.scope_engine import analyse_request
from app.core.config import settings

router = APIRouter(prefix="/api")

@router.get("/health")
def health(): return {"status": "ok", "mode": "local-mvp"}

@router.get("/dashboard")
def dashboard(db: Session = Depends(get_db)):
    projects = db.scalars(select(Project).order_by(Project.id.desc())).all()
    enquiries = db.scalars(select(Enquiry).order_by(Enquiry.id.desc())).all()
    return {"active_projects": len([p for p in projects if p.status != "Completed"]), "new_enquiries": len([e for e in enquiries if e.status == "New"]), "projects": [ProjectOut.model_validate(p).model_dump() for p in projects[:6]], "enquiries": [{"id": e.id, "name": e.name, "project_title": e.project_title, "status": e.status} for e in enquiries[:5]], "pipeline_value_inr": sum(p.budget_inr or 0 for p in projects if p.status != "Completed")}

@router.get("/projects", response_model=list[ProjectOut])
def list_projects(db: Session = Depends(get_db)):
    return db.scalars(select(Project).order_by(Project.id.desc())).all()

@router.post("/projects", response_model=ProjectOut, status_code=201)
def create_project(payload: ProjectCreate, db: Session = Depends(get_db)):
    project = Project(**payload.model_dump())
    db.add(project); db.commit(); db.refresh(project)
    return project

@router.get("/projects/{project_id}", response_model=ProjectOut)
def get_project(project_id: int, db: Session = Depends(get_db)):
    project = db.get(Project, project_id)
    if not project: raise HTTPException(404, "Project not found")
    return project

@router.post("/projects/{project_id}/analyse")
def analyse_project(project_id: int, db: Session = Depends(get_db)):
    project = db.get(Project, project_id)
    if not project: raise HTTPException(404, "Project not found")
    result = analyse_request(project.original_request)
    return {"project_id": project_id, **result, "engine": "deterministic-fallback", "notice": "Extracted statements are source-derived candidates, not confirmed scope. Review before sharing."}

@router.get("/projects/{project_id}/versions")
def versions(project_id: int, db: Session = Depends(get_db)):
    if not db.get(Project, project_id): raise HTTPException(404, "Project not found")
    rows = db.scalars(select(BriefVersion).where(BriefVersion.project_id == project_id).order_by(BriefVersion.version.desc())).all()
    return [{"id": r.id, "version": r.version, "content": r.content, "reason": r.reason, "created_at": r.created_at.isoformat()} for r in rows]

@router.post("/projects/{project_id}/versions", status_code=201)
def save_version(project_id: int, payload: dict, db: Session = Depends(get_db)):
    if not db.get(Project, project_id): raise HTTPException(404, "Project not found")
    content = payload.get("content", "")
    if not isinstance(content, str) or not content.strip(): raise HTTPException(422, "Brief content is required")
    latest = db.scalar(select(func.max(BriefVersion.version)).where(BriefVersion.project_id == project_id)) or 0
    row = BriefVersion(project_id=project_id, version=latest + 1, content=content, reason=payload.get("reason", "Freelancer saved a brief revision"))
    db.add(row); db.commit(); db.refresh(row)
    return {"id": row.id, "version": row.version, "content": row.content, "reason": row.reason}

@router.post("/public/enquiries", status_code=201)
def create_enquiry(payload: EnquiryCreate, db: Session = Depends(get_db)):
    enquiry = Enquiry(**payload.model_dump())
    db.add(enquiry); db.commit(); db.refresh(enquiry)
    return {"id": enquiry.id, "status": enquiry.status, "message": "Enquiry received in the local demo workspace."}

@router.get("/evaluation/summary")
def evaluation_summary():
    return {"label": "Demo/test-run metrics — not production evaluation", "metrics": [{"name": "Requirement extraction", "value": "Not benchmarked"}, {"name": "Evidence verification", "value": "Not benchmarked"}, {"name": "Unsupported-claim rate", "value": "Not benchmarked"}], "test_cases": 0}


@router.get("/whatsapp/webhook", response_class=PlainTextResponse)
def whatsapp_webhook_verify(
    mode: str | None = Query(default=None, alias="hub.mode"),
    verify_token: str | None = Query(default=None, alias="hub.verify_token"),
    challenge: str | None = Query(default=None, alias="hub.challenge"),
):
    """Meta webhook handshake. Returns the challenge as plain text, as required by Meta."""
    if mode == "subscribe" and settings.whatsapp_verify_token and hmac.compare_digest(verify_token or "", settings.whatsapp_verify_token):
        return PlainTextResponse(challenge or "")
    raise HTTPException(status_code=403, detail="WhatsApp webhook verification failed")

@router.post("/whatsapp/webhook")
async def whatsapp_webhook(request: Request, db: Session = Depends(get_db)):
    """Persist inbound WhatsApp messages and delivery status updates from Meta."""
    raw_body = await request.body()
    if settings.whatsapp_app_secret:
        signature = request.headers.get("X-Hub-Signature-256", "")
        expected = "sha256=" + hmac.new(settings.whatsapp_app_secret.encode(), raw_body, hashlib.sha256).hexdigest()
        if not hmac.compare_digest(signature, expected):
            raise HTTPException(status_code=401, detail="Invalid webhook signature")
    try:
        payload = json.loads(raw_body or b"{}")
    except json.JSONDecodeError:
        raise HTTPException(status_code=400, detail="Invalid JSON payload")
    for entry in payload.get("entry", []):
        for change in entry.get("changes", []):
            value = change.get("value", {})
            for message in value.get("messages", []):
                message_id = str(message.get("id", ""))
                if not message_id or db.scalar(select(WhatsAppMessage).where(WhatsAppMessage.provider_message_id == message_id)):
                    continue
                contact = (value.get("contacts") or [{}])[0]
                phone = str(message.get("from") or contact.get("wa_id") or "")
                text_body = (message.get("text") or {}).get("body", "")
                db.add(WhatsAppMessage(provider_message_id=message_id, phone_number=phone, message_text=text_body, direction="inbound", delivery_status="received"))
            for status in value.get("statuses", []):
                message_id = str(status.get("id", ""))
                row = db.scalar(select(WhatsAppMessage).where(WhatsAppMessage.provider_message_id == message_id)) if message_id else None
                if row:
                    row.delivery_status = str(status.get("status", row.delivery_status))
    db.commit()
    return {"received": True}

@router.get("/whatsapp/messages")
def whatsapp_messages(x_admin_key: str | None = Header(default=None), db: Session = Depends(get_db)):
    """Read the latest WhatsApp messages using the server-side admin key."""
    if not settings.whatsapp_admin_key or not hmac.compare_digest(x_admin_key or "", settings.whatsapp_admin_key):
        raise HTTPException(status_code=401, detail="Invalid admin key")
    rows = db.scalars(select(WhatsAppMessage).order_by(WhatsAppMessage.id.desc()).limit(100)).all()
    return [{"id": r.id, "phone_number": r.phone_number, "message_text": r.message_text, "direction": r.direction, "status": r.delivery_status, "created_at": r.created_at.isoformat()} for r in rows]

@router.post("/whatsapp/send")
async def whatsapp_send(payload: dict, x_admin_key: str | None = Header(default=None), db: Session = Depends(get_db)):
    """Send a WhatsApp text message via Meta Cloud API; requires server-side secrets."""
    if not settings.whatsapp_admin_key or not hmac.compare_digest(x_admin_key or "", settings.whatsapp_admin_key):
        raise HTTPException(status_code=401, detail="Invalid admin key")
    if not settings.whatsapp_access_token or not settings.whatsapp_phone_number_id:
        raise HTTPException(status_code=503, detail="WhatsApp Cloud API is not configured")
    to = str(payload.get("to", "")).strip().replace("+", "").replace(" ", "")
    message = str(payload.get("message", "")).strip()
    if not to.isdigit() or not message or len(message) > 4096:
        raise HTTPException(status_code=422, detail="Provide a valid international phone number and a message (max 4096 characters)")
    url = f"https://graph.facebook.com/{settings.whatsapp_api_version}/{settings.whatsapp_phone_number_id}/messages"
    headers = {"Authorization": f"Bearer {settings.whatsapp_access_token}"}
    body = {"messaging_product": "whatsapp", "recipient_type": "individual", "to": to, "type": "text", "text": {"preview_url": False, "body": message}}
    async with httpx.AsyncClient(timeout=20) as client:
        response = await client.post(url, headers=headers, json=body)
    if response.is_error:
        raise HTTPException(status_code=502, detail="WhatsApp provider rejected the message")
    data = response.json()
    message_id = (data.get("messages") or [{}])[0].get("id")
    if message_id:
        db.add(WhatsAppMessage(provider_message_id=message_id, phone_number=to, message_text=message, direction="outbound", delivery_status="sent"))
        db.commit()
    return {"sent": True, "message_id": message_id}
