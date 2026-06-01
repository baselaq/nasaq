export type UserRole = "admin" | "coach" | "nasaq_admin";

export interface AuthUser {
  sub: string;
  club_id?: string;
  slug?: string;
  role: UserRole;
  active_team_id?: string;
}

export interface JwtPayload extends AuthUser {
  iat?: number;
  exp?: number;
}
