# CyberIDS - Project Overview

## What This Project Does
CyberIDS is an admin-only security monitoring system. It detects and logs malicious activity, summarizes the results into analytics, and lets an administrator review threats and block IPs. The system is designed for visibility and operational response: the admin dashboard continuously pulls the latest data so the UI reflects the current state of the network.

## How The Project Works (In Depth)
### 1. Authentication And Access Control
- The backend issues JWT tokens on successful login.
- The frontend stores the token in local storage and sends it on every admin request.
- Protected API routes validate the token and enforce admin-only access.

### 2. Threat Detection And Logging
- Incoming activity (simulated or real traffic endpoints) is analyzed server-side.
- Each threat is saved to the database with source IP, attack type, severity, risk score, and timestamp.
- When the risk score is high, the backend can automatically block the IP.

### 3. Blocking Pipeline
- The admin can manually block an IP from the dashboard.
- The backend saves the block entry with a reason and timestamp.
- Blocked IPs are displayed in the admin UI and used in protection checks.

### 4. Analytics And Visualization
- Analytics are derived from stored threat logs: total threats, attack type distribution, severity distribution, high-risk count, and average risk score.
- The UI displays charts (pie and line) to summarize behavior and trends.

### 5. Admin Dashboard Flow
- The React app polls the backend on an interval.
- The dashboard renders a live threats table, analytics charts, blocked IP list, and recommendations panel.
- The system is admin-only, so all users are treated as administrators.

## Backend Tech And Packages
**Core Tech**
- Python 3
- FastAPI (REST API)
- SQLAlchemy (ORM)
- SQLite (default database)
- JWT-based auth (python-jose)

**Python Packages (from `requirements.txt`)**
- `fastapi==0.110.0`
- `uvicorn==0.29.0`
- `sqlalchemy==2.0.29`
- `passlib[bcrypt]==1.7.4`
- `bcrypt==4.1.2`
- `python-jose==3.3.0`
- `pydantic==2.6.4`
- `email-validator==2.1.1`

## Frontend Tech
- React 19
- React Router
- Recharts (charts)
- Bootstrap 5

## Key API Endpoints (Summary)
- `POST /register` - Create an admin account
- `POST /login` - Obtain JWT token
- `GET /admin/threats` - Fetch threat logs
- `GET /admin/blocked` - Fetch blocked IPs
- `GET /admin/statistics` - Fetch aggregated analytics
- `POST /admin/block-ip` - Manually block an IP

## How To Run
### Backend (FastAPI)
```bash
cd server
python -m venv .venv
.\.venv\Scripts\activate
pip install -r ..\requirements.txt
python -m uvicorn main:app --reload
```

### Frontend (React)
```bash
cd client
npm install
npm start
```

## Notes
- Backend runs on `http://127.0.0.1:8000`
- Frontend runs on `http://localhost:3000`
- The app is configured as admin-only for simplicity and operational clarity.
- Interactive menu simulations use randomized source IPs on the same machine.
- The interactive menu only includes attack simulation and database status options.
- Localhost (`127.0.0.1` / `::1`) is never blocked, and any existing localhost blocks are cleared on backend startup.

## Full Project Build Procedure (End-to-End)
This is the step-by-step process to build the complete system, from backend to database to frontend UI. It's written as a practical workflow you can follow when developing and extending the project.

### 1. Plan The System
- Define the core features: authentication, threat logging, blocking, analytics, and admin dashboard.
- Decide the data model: threats, blocked IPs, admin users.
- Choose the stack: backend (FastAPI + SQLAlchemy), database (SQLite for local dev), frontend (React + Recharts + Bootstrap).

### 2. Build The Backend (API + Logic)
1. Create the `server/` folder and `main.py`.
2. Wire up the FastAPI app, CORS, and environment config.
3. Scaffold the FastAPI app entrypoint in `main.py`.
4. Create database models in SQLAlchemy: `AdminUser`, `ThreatLog`, `BlockedIP`.
5. Create the database session and tables (SQLite dev can auto-create on startup).
6. Implement authentication with `passlib` (hashing) and `python-jose` (JWT).
7. Protect admin routes with token validation.
8. Implement the core API: `/register`, `/login`, `/admin/threats`, `/admin/blocked`, `/admin/statistics`, `/admin/block-ip`.
9. Implement threat detection simulation and auto-blocking for high-risk IPs.
10. Test endpoints with `curl` or Postman to verify JSON outputs.

### 3. Build The Database Layer
- Use SQLAlchemy ORM to map each model to a table.
- Store timestamps and indices for fast filtering.
- Keep the schema consistent with the data the frontend expects.
- Validate the database by inserting sample threat logs and verifying analytics.

### 4. Build The Frontend (Web UI)
1. Scaffold React app in `client/`.
2. Install dependencies: React Router, Recharts, Bootstrap.
3. Implement authentication flow: login form, JWT storage, token on API calls.
4. Build core dashboard pages: threats table, analytics charts, blocked IP list, recommendations panel.
5. Connect frontend to backend with `fetch` or `axios`.
6. Poll or refresh periodically to show live data.
7. Style the UI with Bootstrap for responsive layout and severity emphasis.

### 5. Run The Full System Locally
1. Start backend from `server/` with `python -m uvicorn main:app --reload`.
2. Start frontend from `client/` with `npm start`.
3. Open the app at `http://localhost:3000` and confirm backend at `http://127.0.0.1:8000`.
4. Register an admin user, log in, and verify threats, analytics, and blocking.

### 6. Extend Or Deploy (Optional Next Steps)
- Swap SQLite to Postgres for production.
- Add role-based access if needed.
- Host backend on a cloud VM or container.
- Deploy frontend with a static host (Vercel, Netlify, or Nginx).

## Architecture
See `architecture.md` for the main system diagram and block diagrams.
