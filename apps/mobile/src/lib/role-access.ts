import type { MeResponse } from "@/lib/api-client";

export function isAdmin(me: MeResponse | null): boolean {
  return me?.role === "admin";
}

export function isCoach(me: MeResponse | null): boolean {
  return me?.role === "coach";
}

export function canManageMembers(me: MeResponse | null): boolean {
  return isAdmin(me);
}

export function canManageFees(me: MeResponse | null): boolean {
  return isAdmin(me);
}

export function canManageCoaches(me: MeResponse | null): boolean {
  return isAdmin(me);
}

export function canManageTeams(me: MeResponse | null): boolean {
  return isAdmin(me);
}

export function canViewMemberAttendanceHistory(me: MeResponse | null): boolean {
  return isAdmin(me);
}
