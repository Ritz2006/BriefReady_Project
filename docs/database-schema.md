# Database schema (MVP)

## Implemented
- `projects`: client name, category, original request, deadline, optional INR budget and stage.
- `brief_versions`: append-only version rows associated with a project.
- `enquiries`: public intake fields and new/converted status placeholder.

## Planned expansion
`users`, `freelancer_profiles`, `clients`, `project_requirements`, `deliverables`, `tasks`, `dependencies`, `clarification_questions`, `client_responses`, `conversations`, `conversation_messages`, `project_briefs`, `evidence_sources`, `agent_runs`, `agent_tool_events`, `approval_records`, `portfolio_projects`, `testimonials`, `uploaded_files`, `notifications`, and `audit_logs`.

Before production, every private entity must include tenant ownership and enforce foreign-key and authorization checks. Current MVP is local single-user demo data and does not claim multi-tenant isolation.
