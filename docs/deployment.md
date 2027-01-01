# Deploy BriefReady (GitHub → Render → Vercel)

This ZIP contains the source code. It is not already hosted. Use the same GitHub repository for both services.

## 1. Upload to GitHub

1. Extract `BriefReady_Project.zip`.
2. Create an empty GitHub repository named `BriefReady_Project` (or any name you prefer). Do not add a README or .gitignore during creation.
3. Open the extracted folder in a terminal and run:

```bash
git init
git add .
git commit -m "Deploy BriefReady Freelancer Portal"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/BriefReady_Project.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username. Never commit `.env` files or access tokens.

## 2. Deploy API + PostgreSQL on Render

1. In Render choose **New → Blueprint** and connect the repository. Render detects the root `render.yaml` and creates the FastAPI service and PostgreSQL database.
2. In the API service environment, set `CORS_ORIGINS` temporarily to `http://localhost:5173`; after Vercel deploys, replace it with your exact `https://YOUR-APP.vercel.app` URL.
3. Wait for the service to become live. API health: `https://YOUR-API.onrender.com/api/health`; interactive API docs: `/docs`.

## 3. Deploy frontend on Vercel

1. Import the same GitHub repository in Vercel.
2. Set **Root Directory** to `frontend`. Framework preset: **Vite**. Build command: `npm run build`; output directory: `dist`.
3. Add environment variable `VITE_API_URL` = `https://YOUR-API.onrender.com` (no trailing slash).
4. Deploy. Copy the resulting Vercel URL into Render's `CORS_ORIGINS` and redeploy the API.

## 4. Connect WhatsApp (Meta Cloud API)

WhatsApp cannot be made live by code or Vercel deployment alone. Meta requires your own WhatsApp Business Platform setup and credentials.

1. Create/configure a Meta app with the WhatsApp product and a WhatsApp Business phone number.
2. In Render → API service → Environment, set:
   - `WHATSAPP_ACCESS_TOKEN` — Meta access token (keep private).
   - `WHATSAPP_PHONE_NUMBER_ID` — the Meta phone-number ID, not the phone number.
   - `WHATSAPP_VERIFY_TOKEN` — a long random string you choose.
   - `WHATSAPP_ADMIN_KEY` — another long random secret for the protected send/inbox endpoints.
   - `WHATSAPP_APP_SECRET` — your Meta app secret (recommended; enables webhook signature verification).
3. In Meta webhook settings, set callback URL to `https://YOUR-API.onrender.com/api/whatsapp/webhook`, enter the exact `WHATSAPP_VERIFY_TOKEN`, and subscribe to `messages`.
4. The backend verifies the webhook, stores incoming text messages in PostgreSQL, records outgoing messages, and exposes a protected inbox endpoint.

### WhatsApp API endpoints

- `GET /api/whatsapp/webhook` — Meta verification handshake.
- `POST /api/whatsapp/webhook` — receives messages/status events.
- `GET /api/whatsapp/messages` — latest 100 messages; requires `X-Admin-Key`.
- `POST /api/whatsapp/send` — send text; JSON body `{"to":"91XXXXXXXXXX","message":"Hello"}` and `X-Admin-Key` header.

The send endpoint is a protected integration endpoint, not a public browser UI. Do not place the admin key in frontend code. Use Meta-approved templates for business-initiated messages outside the customer-service window, and obtain the required opt-in.

## 5. Smoke checks

- Open the Vercel URL and navigate the app.
- Open `https://YOUR-API.onrender.com/api/health`; expect `{"status":"ok",...}`.
- Create a test project and run scope analysis.
- Submit a test enquiry through the profile form.
- Complete Meta webhook verification and send/receive a test WhatsApp message.

## Important limitations

This is a deployable MVP, not a hardened public SaaS. It currently has no real freelancer login, tenant isolation, role-based access, rate limiting, or audited user sessions. The WhatsApp inbox/send endpoints are admin-key protected but are not a substitute for per-user authorization. Do not use this deployment for confidential client information or open public access until authentication, authorization, rate limiting, privacy controls, backups, and monitoring are implemented.
