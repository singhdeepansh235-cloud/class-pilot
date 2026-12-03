from pydantic import BaseModel

from app.models.user import Role


class DashboardSummary(BaseModel):
    institute_name: str
    institute_slug: str
    user_name: str
    user_role: Role
    students: int = 0
    classes_today: int = 0
    attendance_rate: int = 0

