# BriefReady – Freelancer Portal

A smarter way for freelancers to manage projects, understand client requirements, and create clear project briefs.

BriefReady is a freelancer-focused portal designed to make the early stages of working with clients easier. It helps freelancers organize project information, analyze project scope, identify missing details, and maintain clearer communication before starting work.

---

# Live Application

**Deployed Website:** (https://brief-ready-project-umber.vercel.app)

**GitHub Repository:** [Add Your GitHub Repository URL Here]

Open the deployed website using the Vercel link above. The application is intended to be accessible directly through a web browser without requiring a local installation.

---

# Project Overview

Working with clients often involves unclear requirements, incomplete information, and repeated conversations.

BriefReady aims to simplify this process by bringing important project information into one place.

The portal provides a structured environment where freelancers can manage projects, review requirements, identify scope-related questions, and prepare better project briefs.

---

# Features

- **Dashboard:** A central place to view and manage projects.
- **Project Management:** Create and organize client projects.
- **Scope Analysis:** Review project requirements and identify potential gaps.
- **Clarifications:** Identify questions that need to be answered before work begins.
- **Brief Editor:** Prepare and organize structured project briefs.
- **Version History Foundation:** Support for tracking changes to project briefs.
- **Public Freelancer Profile:** A foundation for presenting freelancer information.
- **Client Enquiries:** A place to manage incoming project enquiries.
- **Settings:** Application configuration and preferences.

---

# Technology Stack

**Frontend**
- React
- TypeScript
- Vite
- CSS

**Backend**
- Python
- FastAPI
- SQLite

**Deployment**
- Vercel
- GitHub

**Database**
- SQLite for the initial development setup.
- PostgreSQL can be configured for persistent production storage.

---

# Project Structure

```text
BriefReady_Project/
│
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── styles.css
│   ├── package.json
│   └── vite.config.ts
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── database.py
│   │   └── main.py
│   ├── tests/
│   └── requirements.txt
│
├── api/
│   └── [...path].py
│
├── docs/
│
├── package.json
├── requirements.txt
├── vercel.json
├── render.yaml
└── README.md
```

---

# Getting Started

Follow these instructions to run the project on your computer.

## 1. Prerequisites

Make sure you have the following installed:

- Node.js and npm
- Python 3.10 or later
- Git
- Visual Studio Code (recommended)

## 2. Download the Project

Clone the repository:

```bash
git clone https://github.com/YOUR_USERNAME/BriefReady_Project.git
```

Navigate into the project directory:

```bash
cd BriefReady_Project
```

If you downloaded the ZIP instead, extract it and open the inner `BriefReady_Project` folder in Visual Studio Code.

## 3. Set Up the Frontend

Open a terminal inside the project directory.

Navigate to the frontend:

```bash
cd frontend
```

Install the dependencies:

```bash
npm install
```

If you are using Windows PowerShell and npm is blocked by the execution policy, use:

```powershell
npm.cmd install
```

Start the frontend development server:

```powershell
npm.cmd run dev
```

Open your browser and visit:

**http://localhost:5173**

The frontend should now be accessible locally.

## 4. Set Up the Backend

Open a second terminal in Visual Studio Code.

Navigate to the backend directory:

```bash
cd backend
```

Create a Python virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install the required Python packages:

```bash
pip install -r requirements.txt
```

Start the FastAPI server:

```bash
uvicorn app.main:app --reload
```

The backend should now be available at:

**http://127.0.0.1:8000**

To access the interactive API documentation, visit:

**http://127.0.0.1:8000/docs**

---

# Running the Project Locally

To run the complete local development setup:

1. Start the backend in the first terminal.
2. Start the frontend in the second terminal.
3. Open http://localhost:5173 in your browser.
4. Use the application through the local development environment.

The frontend must be configured to communicate with the correct backend API address.

---

# Deploying on Vercel

The project includes a Vercel configuration file.

To deploy:

1. Push the project to your GitHub repository.
2. Visit https://vercel.com.
3. Sign in using your GitHub account.
4. Select **Add New Project**.
5. Import the `BriefReady_Project` repository.
6. Keep the project root directory selected.
7. Review the build and deployment settings.
8. Add any required environment variables.
9. Click **Deploy**.

Once deployment finishes, Vercel will provide a public website URL.

Add that URL to the Live Application section at the beginning of this README.

**Important:** The frontend and backend routing must be compatible with the Vercel configuration. A successful deployment should be followed by testing the main application and API endpoints.

---

# Environment Configuration

Environment-specific settings should be stored in environment files rather than hardcoded into the source code.

Example environment files are provided in the project.

Do not upload passwords, private API keys, database credentials, or other sensitive information to GitHub.

For production deployment, configure the required environment variables through the Vercel project settings.

---

# Database Information

The initial project includes SQLite for development.

For a production environment where project information needs to persist reliably, configure a managed PostgreSQL database and connect it through the appropriate database environment variable.

Do not rely on temporary serverless filesystem storage for permanent user data.

---

# Running Tests

To run the backend tests:

```bash
cd backend
pip install -r requirements.txt
pytest
```

Review the test output to confirm whether the tests pass.

---

# Future Improvements

Potential improvements for future versions include:

- User authentication and account management.
- Secure client and freelancer workspaces.
- PostgreSQL integration.
- Improved project collaboration.
- Advanced scope analysis.
- Notifications and communication integrations.
- More comprehensive project and brief version management.
- Production-level security and access controls.

---

# Project Status

BriefReady is an initial MVP intended to establish the core freelancer project management and briefing workflow.
Some features may require further development before the application is suitable for production use, particularly authentication, data isolation, security, and persistent database configuration.

---

# Author
Riddhi Bansal 
Mehul Sehgal
