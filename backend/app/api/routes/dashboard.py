from fastapi import APIRouter, Depends

from app.api.deps import CurrentUser, require_roles
from app.models import Role
from app.schemas.dashboard import DashboardSummary

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get(
    "/summary",
    response_model=DashboardSummary,
    dependencies=[Depends(require_roles(Role.OWNER, Role.ADMIN, Role.TEACHER))],
)
def dashboard_summary(current_user: CurrentUser) -> DashboardSummary:
    # The tenant is taken from the authenticated database user, never a client-supplied ID.
    institute = current_user.institute
    return DashboardSummary(
        institute_name=institute.name,
        institute_slug=institute.slug,
        user_name=current_user.full_name,
        user_role=current_user.role,
    )

