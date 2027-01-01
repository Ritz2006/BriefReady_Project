# BriefReady Freelancer Portal

A deployable React + FastAPI MVP. The repository is configured for a **single Vercel project**: the React app is built from `frontend/`, and FastAPI endpoints are served by the Vercel Python function in `api/[...path].py`.

## Deploy to Vercel

1. Upload this entire folder to a GitHub repository named `BriefReady_Project`.
2. In Vercel choose **Add New → Project**, import that GitHub repository, and keep the **Root Directory** as `./` (the repository root).
3. Keep the detected/default build settings. `vercel.json` already defines the build command and output directory. Click **Deploy**.
4. Open the generated `.vercel.app` URL. The API health check is at `/api/health`.

No `VITE_API_URL` is needed: the frontend calls `/api/...` on the same Vercel domain.

## Important: persistent database

The app can start on Vercel without extra database setup, but its default SQLite database is placed in `/tmp`, which is temporary on serverless hosting. **Do not rely on it for saved projects.** For persistent data, create a managed PostgreSQL database (for example, Neon), then add `DATABASE_URL` in Vercel → Project → Settings → Environment Variables. Use the provider's PostgreSQL connection string (prefer pooled/serverless connection string), then redeploy. The app automatically uses PostgreSQL when `DATABASE_URL` is set.

Optional WhatsApp integration is not activated by default. It requires Meta Business credentials and secure Vercel environment variables; never commit secrets to GitHub.

## Local development

Backend: `cd backend`, install `requirements.txt`, then run `uvicorn app.main:app --reload`.
Frontend: `cd frontend`, run `npm install` and `npm run dev`.

## MVP limitations

This is a functional MVP foundation, not a production-ready multi-user SaaS. Authentication, tenant isolation, role-based access, rate limiting, privacy controls, backups and audit hardening are not implemented. Do not store confidential client data until those controls are added.
"# BriefReady_Project" 
