<<<<<<< HEAD
# ClassPilot — Phase 1

ClassPilot is a multi-tenant SaaS starter for coaching institutes in India. Phase 1 provides institute owner registration, login, role-aware signed sessions, tenant-scoped API access, PostgreSQL configuration and a responsive dashboard.

## Project layout

```text
backend/
  app/
    api/                 FastAPI dependencies and routes
    core/                Settings and password/JWT security
    db/                  SQLAlchemy base and session
    models/               Institute and user models
    schemas/               Pydantic request and response models
  migrations/             Alembic environment and revisions
  tests/                  Backend auth and tenant isolation tests
frontend/
  src/                    React + TypeScript application and tests
compose.yaml              Local PostgreSQL 16 service
.env.example              Secret-free environment template
```

## Requirements

- Windows 10 or 11 with PowerShell
- Python 3.12 (the Python launcher command `py -3.12` should work)
- Node.js 20 or newer with npm
- PostgreSQL 16, either installed locally or started through Docker Desktop and Docker Compose

The backend requires a PostgreSQL URL. Automated backend tests use an isolated in-memory SQLite database, so they do not need a running PostgreSQL server.

## Windows setup

Run these commands from the repository folder in PowerShell.

### 1. Create local secrets

The generated values stay in the ignored `.env` file and are not committed.

```powershell
$secretValue = python -c "import secrets; print(secrets.token_urlsafe(48))"
$databasePassword = python -c "import secrets; print(secrets.token_urlsafe(24))"
@"
POSTGRES_USER=classpilot
POSTGRES_PASSWORD=$databasePassword
POSTGRES_DB=classpilot
SECRET_KEY=$secretValue
"@ | Set-Content -Encoding ascii .env
```

If `python` does not point to Python 3.12, install Python 3.12 and use `py -3.12` for the generation commands instead.

### 2. Start PostgreSQL

With Docker Desktop running:

```powershell
docker compose up -d db
```

Or start a local PostgreSQL 16 server and set `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `POSTGRES_HOST`, and `POSTGRES_PORT` in `.env` to match that server.

### 3. Install and run the API

```powershell
Set-Location .\backend
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -e ".[dev]"
alembic upgrade head
uvicorn app.main:app --reload
```

The API is at `http://127.0.0.1:8000`. Interactive API documentation is at `http://127.0.0.1:8000/api/docs`; ReDoc is at `http://127.0.0.1:8000/api/redoc`; the OpenAPI JSON is at `http://127.0.0.1:8000/api/openapi.json`.

### 4. Install and run the web app

Open a second PowerShell window at the repository folder:

```powershell
Set-Location .\frontend
npm install
npm run dev
```

Open `http://127.0.0.1:5173`. Vite proxies `/api` requests to the local FastAPI server.

## Run automated tests

Backend tests (activate the backend virtual environment first):

```powershell
Set-Location .\backend
python -m pytest
```

Frontend tests:

```powershell
Set-Location .\frontend
npm test
```

Build the frontend for production with `npm run build` from `frontend`.

## API overview

| Method | Route | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Create an institute and its first owner account |
| `POST` | `/api/auth/login` | Verify an account and issue a signed bearer token |
| `GET` | `/api/auth/me` | Return the authenticated user and institute |
| `GET` | `/api/dashboard/summary` | Return the signed-in user's institute dashboard summary |
| `POST` | `/api/team/users` | Create a staff account inside the authenticated institute |
| `GET` | `/health` | Lightweight service health check |

Registration creates an owner. Owners can create admin and teacher accounts; admins can create teacher accounts. Staff accounts are always attached to the authenticated user's institute, and clients cannot create additional owners.

## Tenant isolation and security

- Each user has a required `institute_id`; each account belongs to one institute.
- The server signs short-lived HS256 JWTs that carry the user ID, institute ID, and role. It verifies the issuer, audience, expiry, signature, and token claims against the current user row on every authenticated request.
- Tenant identity is resolved from that authenticated user. Dashboard routes do not accept a tenant ID from the client.
- Passwords are stored as Argon2 hashes. Login returns the same error for unknown emails and incorrect passwords.
- A unique email can belong to one ClassPilot account. The first account created for an institute is its owner.
- The frontend keeps the bearer token in `sessionStorage`; it is cleared when the user signs out or the API rejects an expired session.
- Secrets are read from environment variables. `.env` is ignored by Git; generate fresh values for every environment and do not commit them.

Dashboard counters are intentionally zero until student, class, and attendance modules are added in later phases. Alembic owns the database schema; apply future schema changes with new revisions rather than `create_all` in the application.

=======
# class-pilot
>>>>>>> adb130aa2e6d531d659040a9a5dea911b0311111
