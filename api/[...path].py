"""Vercel catch-all serverless entry point for the BriefReady FastAPI app."""
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "backend"))

# Vercel's writable filesystem is /tmp. For persistent data, set DATABASE_URL
# to a managed PostgreSQL connection string in Vercel project settings.
if os.getenv("VERCEL") and not os.getenv("DATABASE_URL"):
    os.environ["DATABASE_URL"] = "sqlite:////tmp/briefready.db"

from app.main import app  # noqa: E402
