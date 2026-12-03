from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import auth, dashboard, team
from app.core.config import settings

app = FastAPI(
    title="ClassPilot API",
    description="Authentication, tenant identity, and the Phase 1 institute dashboard.",
    version="0.1.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)
app.include_router(auth.router, prefix="/api")
app.include_router(dashboard.router, prefix="/api")
app.include_router(team.router, prefix="/api")


@app.get("/health", tags=["system"], include_in_schema=False)
def health_check() -> dict[str, str]:
    return {"status": "ok"}

