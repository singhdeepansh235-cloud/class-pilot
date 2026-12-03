export type UserRole = "owner" | "admin" | "teacher";

export interface SessionData {
  access_token: string;
  token_type: "bearer";
  expires_in: number;
  user: {
    id: string;
    institute_id: string;
    full_name: string;
    email: string;
    role: UserRole;
  };
}

export interface DashboardSummary {
  institute_name: string;
  institute_slug: string;
  user_name: string;
  user_role: UserRole;
  students: number;
  classes_today: number;
  attendance_rate: number;
}

