# Architecture

## MVP topology

`React/Vite browser app -> FastAPI REST API -> SQLAlchemy -> SQLite`

The frontend uses a same-origin `/api` proxy in local development. The backend owns persistence and scope analysis. The analysis service is deterministic and intentionally conservative: extracted sentence fragments are labelled as candidates, gaps are explicitly surfaced, and a freelancer must review all results.

## Trust boundaries

- Original client request is retained unchanged as the source record.
- Extracted text is not automatically a confirmed requirement.
- Public enquiry intake is separate from private project display.
- No public portfolio publication or client-facing brief publishing is implemented in this MVP.
- No secrets are placed in browser code.

## Next production architecture

Add authenticated sessions and a freelancer/tenant ownership key to every private row. Enforce ownership in API queries and database policy. Move file assets to private object storage with short-lived signed URLs. Use PostgreSQL migrations (Alembic), background agent runs, provider adapters, structured output validation, audit events, rate limiting, backups and monitoring before production use.
