
import io
from pathlib import Path

from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from openai import OpenAI

from app.core.config import settings

router = APIRouter(prefix="/api/aria", tags=["Aria"])

ALLOWED_EXTENSIONS = {".pdf", ".docx", ".doc", ".pptx", ".ppt", ".txt"}
MAX_FILE_SIZE = settings.aria_max_file_size_mb * 1024 * 1024


def extract_text(filename: str, content: bytes) -> str:
    extension = Path(filename).suffix.lower()

    if extension == ".txt":
        return content.decode("utf-8", errors="replace")

    if extension == ".pdf":
        from pypdf import PdfReader
        reader = PdfReader(io.BytesIO(content))
        return "\n".join(page.extract_text() or "" for page in reader.pages)

    if extension == ".docx":
        from docx import Document
        document = Document(io.BytesIO(content))
        return "\n".join(p.text for p in document.paragraphs)

    if extension == ".pptx":
        from pptx import Presentation
        presentation = Presentation(io.BytesIO(content))
        lines = []
        for slide in presentation.slides:
            for shape in slide.shapes:
                if hasattr(shape, "text"):
                    lines.append(shape.text)
        return "\n".join(lines)

    if extension in {".doc", ".ppt"}:
        raise HTTPException(
            status_code=400,
            detail="Older .doc and .ppt files are not supported. Please save them as .docx or .pptx."
        )

    raise HTTPException(status_code=400, detail="Unsupported file type.")


@router.post("/chat")
async def aria_chat(
    message: str = Form(default=""),
    file: UploadFile | None = File(default=None)
):
    if not settings.openai_api_key:
        raise HTTPException(
            status_code=503,
            detail="Aria AI is not configured. Add OPENAI_API_KEY to the backend environment."
        )

    document_text = ""

    if file:
        filename = file.filename or "upload"
        extension = Path(filename).suffix.lower()

        if extension not in ALLOWED_EXTENSIONS:
            raise HTTPException(status_code=400, detail="Unsupported file format.")

        content = await file.read()

        if len(content) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=413,
                detail=f"File exceeds the {settings.aria_max_file_size_mb} MB limit."
            )

        try:
            document_text = extract_text(filename, content)
        except HTTPException:
            raise
        except Exception:
            raise HTTPException(status_code=400, detail="Could not read this document.")

    if not message.strip() and not document_text.strip():
        raise HTTPException(status_code=400, detail="Please enter a message or upload a document.")

    if len(document_text) > 60000:
        document_text = document_text[:60000] + "\n[Document text truncated]"

    prompt = f"""
You are Aria, the AI project-scoping assistant inside BriefReady.

Help freelancers turn client requests into clear, realistic project briefs.

Analyse the user's message and any supplied document.

Return:
1. Project overview
2. Requirements identified
3. Deliverables
4. Timeline and budget information, if supplied
5. Missing information
6. Important questions to ask the client
7. Risks, contradictions or unclear requirements
8. Recommended next steps

Never invent client requirements, prices, deadlines or commitments.
Clearly distinguish extracted information from assumptions.
If information is missing, say so.
Use clear headings and practical language.
Remind the freelancer to review the proposed brief before sharing it.

USER MESSAGE:
{message}

DOCUMENT CONTENT:
{document_text}
"""

    try:
        client = OpenAI(api_key=settings.openai_api_key)
        response = client.chat.completions.create(
            model=settings.openai_model,
            messages=[
                {
                    "role": "system",
                    "content": "You are Aria, a careful and professional freelance project-scoping assistant."
                },
                {"role": "user", "content": prompt}
            ],
            temperature=0.3
        )

        reply = response.choices[0].message.content or "I couldn't generate a response."
        return {"reply": reply}

    except Exception:
        raise HTTPException(
            status_code=502,
            detail="Aria could not contact the AI service. Please try again."
        )
