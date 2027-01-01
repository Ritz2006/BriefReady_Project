from app.services.scope_engine import analyse_request

def test_vague_request_flags_missing_details():
    result = analyse_request("Build us a modern website quickly.")
    assert result["risk_level"] in {"Medium", "High"}
    assert result["missing_information"]
    assert result["questions"]

def test_extracts_source_text_as_candidate():
    result = analyse_request("Create a landing page with a contact form.")
    assert any("landing page" in item["text"].lower() for item in result["requirements"])
