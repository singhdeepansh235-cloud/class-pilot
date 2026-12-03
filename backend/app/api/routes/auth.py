import re
from uuid import uuid4

from fastapi import APIRouter, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from app.api.deps import CurrentUser, DatabaseSession
from app.core.config import settings
from app.core.security import (
    DUMMY_PASSWORD_HASH,
    create_access_token,
    hash_password,
    verify_password,
)
from app.models import Institute, Role, User
from app.schemas.auth import (
    AuthUser,
    CurrentUserResponse,
    LoginRequest,
    RegisterRequest,
    TokenResponse,
)

router = APIRouter(prefix="/auth", tags=["authentication"])


def _auth_user(user: User) -> AuthUser:
    return AuthUser(
        id=str(user.id),
        institute_id=str(user.institute_id),
        full_name=user.full_name,
        email=user.email,
        role=user.role,
    )


def _issue_token(user: User) -> TokenResponse:
    return TokenResponse(
        access_token=create_access_token(user.id, user.institute_id, user.role),
        expires_in=settings.access_token_expire_minutes * 60,
        user=_auth_user(user),
    )


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, db: DatabaseSession) -> TokenResponse:
    existing = db.scalar(select(User.id).where(User.email == str(payload.email)))
    if existing is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email is already registered",
        )

    base_slug = re.sub(r"[^a-z0-9]+", "-", payload.institute_name.lower()).strip("-")
    slug = f"{base_slug[:160] or 'institute'}-{uuid4().hex[:8]}"
    institute = Institute(name=payload.institute_name, slug=slug)
    user = User(
        institute=institute,
        full_name=payload.full_name,
        email=str(payload.email),
        password_hash=hash_password(payload.password),
        role=Role.OWNER,
    )
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with these details already exists",
        ) from None
    db.refresh(user)
    return _issue_token(user)


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: DatabaseSession) -> TokenResponse:
    user = db.scalar(select(User).where(User.email == str(payload.email)))
    candidate_hash = user.password_hash if user else DUMMY_PASSWORD_HASH
    password_is_valid = verify_password(payload.password, candidate_hash)
    if (
        user is None
        or not password_is_valid
        or not user.is_active
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return _issue_token(user)


@router.get("/me", response_model=CurrentUserResponse)
def current_user_profile(current_user: CurrentUser) -> CurrentUserResponse:
    return CurrentUserResponse(
        **_auth_user(current_user).model_dump(),
        institute_name=current_user.institute.name,
        institute_slug=current_user.institute.slug,
    )

