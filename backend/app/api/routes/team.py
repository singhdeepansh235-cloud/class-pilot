from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from app.api.deps import CurrentUser, DatabaseSession, require_roles
from app.core.security import hash_password
from app.models import Role, User
from app.schemas.auth import AuthUser, CreateStaffRequest

router = APIRouter(prefix="/team", tags=["team"])


@router.post(
    "/users",
    response_model=AuthUser,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_roles(Role.OWNER, Role.ADMIN))],
)
def create_staff_user(
    payload: CreateStaffRequest,
    current_user: CurrentUser,
    db: DatabaseSession,
) -> AuthUser:
    if current_user.role == Role.ADMIN and payload.role != Role.TEACHER:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admins can create teacher accounts only",
        )
    existing = db.scalar(select(User.id).where(User.email == str(payload.email)))
    if existing is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email is already registered",
        )

    user = User(
        institute_id=current_user.institute_id,
        full_name=payload.full_name,
        email=str(payload.email),
        password_hash=hash_password(payload.password),
        role=payload.role,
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
    return AuthUser(
        id=str(user.id),
        institute_id=str(user.institute_id),
        full_name=user.full_name,
        email=user.email,
        role=user.role,
    )

