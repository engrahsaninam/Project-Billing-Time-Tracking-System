## Project Billing & Time Tracking

Full‑stack assessment for a project billing and time tracking system with Kanban drag‑and‑drop.

### Tech Stack
- Backend: FastAPI, SQLAlchemy, SQLite, JWT
- Frontend: Next.js (App Router), TypeScript

---

## Setup

### 1) Backend
From the `backend` directory:

1. Create venv:
   - `python -m venv .venv`
2. Install deps:
   - `.venv\Scripts\pip install -r requirements.txt`
3. Create `backend/.env`:
```
DATABASE_URL=sqlite:///./app.db
JWT_SECRET=change_me
JWT_EXPIRES_MINUTES=10080
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=change_me
```
4. Run backend:
   - `.venv\Scripts\uvicorn app.main:app --port 4010 --reload`

Backend URL: `http://127.0.0.1:4010`

### 2) Frontend
From the `frontend` directory:

1. Install deps:
   - `npm install`
2. Run frontend:
   - `npm run dev`

Frontend URL: `http://localhost:3000`

---

## Admin Access
Admin accounts are created automatically on backend startup when `ADMIN_EMAIL` and
`ADMIN_PASSWORD` are set in `backend/.env`.

Log in with those credentials to access project management features.

---

## Docs
- API Documentation: `docs/API.md`
- ERD Diagram: `docs/ERD.md`
