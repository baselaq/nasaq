export type UserRole = "admin" | "coach" | "nasaq_admin";

export interface AuthUser {
  sub: string;
  club_id?: string;
  slug?: string;
  role: UserRole;
}

export interface JwtPayload extends AuthUser {
  iat?: number;
  exp?: number;
}
