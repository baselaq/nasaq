export function buildActivityFeedSummary(
  type: string,
  payload: Record<string, unknown>,
): string {
  switch (type) {
    case "member_created":
      return `New member: ${String(payload.name ?? "Member")}`;
    case "member_self_registered":
      return `Self-registration pending: ${String(payload.name ?? "Member")}`;
    case "event_created":
      return `Event created: ${String(payload.title ?? "Event")}`;
    case "rsvp_received":
      return `RSVP ${String(payload.status ?? "updated")}`;
    case "invoice_created":
      return `Invoice assigned (${String(payload.referenceCode ?? "—")})`;
    case "payment_pending":
      return `Payment pending confirmation (${String(payload.referenceCode ?? "—")})`;
    case "payment_confirmed":
      return `Payment confirmed (${String(payload.referenceCode ?? "—")})`;
    case "announcement_published":
      return "Announcement published";
    default:
      return type.replaceAll("_", " ");
  }
}

export function activityEventMatchesTeam(
  payload: Record<string, unknown>,
  teamId: string,
): boolean {
  if (payload.teamId === teamId) {
    return true;
  }

  const teamIds = payload.teamIds;
  if (Array.isArray(teamIds) && teamIds.includes(teamId)) {
    return true;
  }

  if (payload.audienceType === "team" && payload.audienceRef === teamId) {
    return true;
  }

  return false;
}
