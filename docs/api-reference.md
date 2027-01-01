# API reference

FastAPI interactive documentation is available at `/docs` when the backend is running.

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/dashboard` | Dashboard summary |
| GET | `/api/projects` | List projects |
| POST | `/api/projects` | Create project |
| GET | `/api/projects/{id}` | Read project |
| POST | `/api/projects/{id}/analyse` | Run deterministic scope analysis |
| GET | `/api/projects/{id}/versions` | List saved brief versions |
| POST | `/api/projects/{id}/versions` | Append a brief version |
| POST | `/api/public/enquiries` | Submit public enquiry |
| GET | `/api/evaluation/summary` | Honest demo evaluation status |

Private routes do not yet have production authentication. Do not expose this backend publicly until authentication and authorization are implemented.
| GET | `/api/whatsapp/webhook` | Verify Meta webhook subscription |
| POST | `/api/whatsapp/webhook` | Receive and persist inbound WhatsApp text messages and update delivery statuses |
| GET | `/api/whatsapp/messages` | Read latest 100 WhatsApp messages; requires `X-Admin-Key` |
| POST | `/api/whatsapp/send` | Send a WhatsApp text message through Meta Cloud API; requires `X-Admin-Key` |

WhatsApp secrets are backend-only environment variables. Never put them in `VITE_*` variables or browser code.
