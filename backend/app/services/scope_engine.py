import re
from typing import Any

QUESTION_BANK = [
    ("Timeline", "What is the expected delivery date?", "A confirmed deadline is needed to assess feasibility and plan milestones."),
    ("Deliverables", "Which exact deliverables should be included?", "A concrete deliverable list prevents different expectations about what is included."),
    ("Content", "Who will provide the final content and assets?", "Content ownership and readiness can affect effort and schedule."),
    ("Acceptance criteria", "What will count as successful completion for each deliverable?", "Acceptance criteria make review and sign-off objective."),
    ("Revisions", "How many revision rounds should be included?", "A revision boundary helps prevent unplanned work."),
    ("Budget", "Is there an agreed budget range for this project?", "Budget context helps align scope with available resources."),
]

def analyse_request(request: str) -> dict[str, Any]:
    text = request.strip()
    sentences = [s.strip(" -•\t") for s in re.split(r"[\n.!?]+", text) if len(s.strip()) > 8]
    requirements = []
    for i, sentence in enumerate(sentences[:30], 1):
        requirements.append({"id": f"REQ-{i:02d}", "text": sentence, "status": "Extracted", "evidence": sentence, "confidence": "Needs freelancer review"})

    lower = text.lower()
    missing = []
    if not re.search(r"\b(by|before|deadline|due|on)\b.*\b(20\d\d|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|week|month|day)\b", lower):
        missing.append("No explicit delivery date or timeline was found.")
    if not re.search(r"\b(₹|inr|rs\.?|budget|\$|usd)\s*\d|\b(budget|price|cost|fee)\b", lower):
        missing.append("No budget or pricing information was found.")
    if not re.search(r"\b(include|deliver|provide|build|create|design|develop|produce|implement)\b", lower):
        missing.append("The requested deliverables are not clearly described.")
    if not re.search(r"\b(client|we will|i will|provided by|supply)\b", lower):
        missing.append("Responsibilities for supplying content, assets or inputs are unclear.")

    conflicts = []
    if re.search(r"\b(no login|without login)\b", lower) and re.search(r"\b(user accounts?|sign in|login required)\b", lower):
        conflicts.append({"issue": "Authentication requirements may conflict.", "evidence": "The request mentions both no-login access and user accounts/sign-in.", "severity": "High"})
    if re.search(r"\b(one page|single page)\b", lower) and re.search(r"\b(\d+ pages|multiple pages|several pages)\b", lower):
        conflicts.append({"issue": "Page-count requirements may conflict.", "evidence": "The request contains both single-page and multi-page language.", "severity": "Medium"})
    questions = []
    for category, question, why in QUESTION_BANK:
        keywords = {"Timeline": ["deadline", "by ", "week", "month", "date"], "Deliverables": ["deliverable", "page", "screen", "module", "feature", "build", "create"], "Content": ["content", "copy", "image", "asset", "logo"], "Acceptance criteria": ["acceptance", "success", "complete", "done"], "Revisions": ["revision", "feedback", "round"], "Budget": ["budget", "₹", "inr", "price", "cost", "fee"]}[category]
        if not any(k in lower for k in keywords):
            questions.append({"category": category, "question": question, "why": why, "priority": "High" if category in ("Deliverables", "Timeline") else "Medium"})
    risk = "High" if conflicts or len(missing) >= 3 else "Medium" if missing else "Low"
    return {"requirements": requirements, "missing_information": missing, "conflicts": conflicts, "questions": questions, "risk_level": risk, "next_action": "Review the extracted statements and send the highest-priority clarification questions." if questions or conflicts else "Review the proposed scope with the client."}
