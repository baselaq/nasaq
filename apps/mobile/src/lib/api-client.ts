import {
  getApiBaseUrl,
  getClubApiUrl,
  getPlatformApiUrl,
} from "./api-config";
import { getStoredClubSlug } from "./token-storage";

export type ApiErrorBody = {
  error?: {
    code?: string;
    message?: string;
    metadata?: Record<string, unknown>;
  };
  code?: string;
  message?: string;
};

export class ApiError extends Error {
  readonly code: string;
  readonly status: number;
  readonly metadata?: Record<string, unknown>;

  constructor(
    status: number,
    code: string,
    message: string,
    metadata?: Record<string, unknown>,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.metadata = metadata;
  }
}

async function parseError(response: Response): Promise<ApiError> {
  let body: ApiErrorBody | undefined;

  try {
    body = (await response.json()) as ApiErrorBody;
  } catch {
    body = undefined;
  }

  const code = body?.error?.code ?? body?.code ?? "request_failed";
  const message =
    body?.error?.message ??
    body?.message ??
    `Request failed with status ${response.status}`;
  const metadata = body?.error?.metadata;

  return new ApiError(response.status, code, message, metadata);
}

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  token?: string | null;
  clubSlug?: string | null;
  baseUrl?: string;
};

async function resolveClubSlug(
  clubSlug?: string | null,
): Promise<string | null> {
  if (clubSlug) {
    return clubSlug;
  }

  return getStoredClubSlug();
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  const slug = await resolveClubSlug(options.clubSlug);
  if (slug) {
    headers["X-Club-Slug"] = slug;
  }

  const baseUrl =
    options.baseUrl ?? (slug ? getClubApiUrl(slug) : getApiBaseUrl());

  const response = await fetch(`${baseUrl}${path}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  if (!response.ok) {
    throw await parseError(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export async function platformRequest<T>(
  path: string,
  options: Omit<RequestOptions, "baseUrl" | "clubSlug" | "token"> = {},
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${getPlatformApiUrl()}${path}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  if (!response.ok) {
    throw await parseError(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export type VerifyOtpResponse = {
  accessToken: string;
};

export type MeResponse = {
  userId: string;
  clubId?: string;
  role: string;
};

export type ClubPickerResult = {
  slug: string;
  name: string;
  city: string | null;
  logoUrl: string | null;
};

export function searchClubPicker(query: string): Promise<ClubPickerResult[]> {
  const params = new URLSearchParams();
  if (query.trim()) {
    params.set("q", query.trim());
  }

  const suffix = params.size > 0 ? `?${params.toString()}` : "";
  return platformRequest(`/platform/club-picker/search${suffix}`);
}

export function redeemInviteCode(code: string): Promise<ClubPickerResult> {
  return platformRequest(
    `/platform/club-picker/invite/${encodeURIComponent(code.trim())}`,
  );
}

export function sendOtp(phone: string, clubSlug?: string | null): Promise<{ ok: true }> {
  return apiRequest("/auth/otp/send", {
    method: "POST",
    body: { phone },
    clubSlug,
  });
}

export function verifyOtp(
  phone: string,
  code: string,
  clubSlug?: string | null,
): Promise<VerifyOtpResponse> {
  return apiRequest("/auth/otp/verify", {
    method: "POST",
    body: { phone, code },
    clubSlug,
  });
}

export function fetchMe(token: string, clubSlug?: string | null): Promise<MeResponse> {
  return apiRequest("/me", { token, clubSlug });
}

export function createUpgradeRequest(token: string, clubSlug?: string | null) {
  return apiRequest("/upgrade-requests", {
    method: "POST",
    token,
    clubSlug,
  });
}

export function checkHealth(): Promise<{ status: string }> {
  return apiRequest("/health");
}

export type Team = {
  id: string;
  clubId: string;
  name: string;
};

export type DashboardChecklistItem = {
  id: string;
  completed: boolean;
  dismissed: boolean;
};

export type ActivityFeedItem = {
  id: string;
  type: string;
  summary?: string;
  payload: Record<string, unknown>;
  createdAt: string;
};

export type QuickAction = {
  id: string;
  label: string;
  route: string;
};

export type DashboardResponse = {
  stats: {
    membersCount: number;
    upcomingEventsCount: number;
    outstandingFeesCount: number;
  };
  checklist: DashboardChecklistItem[];
  activityFeed?: ActivityFeedItem[];
  quickActions?: QuickAction[];
};

export type ClubEvent = {
  id: string;
  title: string;
  startAt: string;
  endAt: string;
  type: string;
  seriesId?: string | null;
  teamId?: string | null;
  startAtJordan?: string;
};

export type FeeType = {
  id: string;
  name: string;
  defaultAmountJod: string;
};

export type Announcement = {
  id: string;
  body: string;
  createdAt: string;
};

export function fetchTeams(token: string, clubSlug?: string | null): Promise<Team[]> {
  return apiRequest("/teams", { token, clubSlug });
}

export function createTeam(
  name: string,
  token: string,
  clubSlug?: string | null,
): Promise<Team> {
  return apiRequest("/teams", {
    method: "POST",
    body: { name },
    token,
    clubSlug,
  });
}

export function updateTeam(
  id: string,
  name: string,
  token: string,
  clubSlug?: string | null,
): Promise<Team> {
  return apiRequest(`/teams/${id}`, {
    method: "PATCH",
    body: { name },
    token,
    clubSlug,
  });
}

export function deleteTeam(
  id: string,
  token: string,
  clubSlug?: string | null,
): Promise<void> {
  return apiRequest(`/teams/${id}`, {
    method: "DELETE",
    token,
    clubSlug,
  });
}

export function fetchDashboard(
  token: string,
  clubSlug?: string | null,
  teamId?: string | null,
): Promise<DashboardResponse> {
  const query = teamId ? `?teamId=${encodeURIComponent(teamId)}` : "";
  return apiRequest(`/dashboard${query}`, { token, clubSlug });
}

export function dismissChecklistItem(
  itemId: string,
  token: string,
  clubSlug?: string | null,
): Promise<DashboardResponse> {
  return apiRequest("/dashboard/checklist", {
    method: "PATCH",
    body: { itemId },
    token,
    clubSlug,
  });
}

export type MemberStatus = "active" | "inactive" | "pending";

export type Member = {
  id: string;
  clubId: string;
  name: string;
  dob: string;
  contactPhone: string;
  guardianPhone: string | null;
  sport: string;
  status: MemberStatus;
  teamIds: string[];
  createdAt: string;
};

export type MemberFilters = {
  search?: string;
  sport?: string;
  teamId?: string;
  status?: MemberStatus;
};

export type MemberInput = {
  name: string;
  dob: string;
  contactPhone: string;
  guardianPhone?: string | null;
  sport: string;
  status?: MemberStatus;
  teamIds?: string[];
};

function buildMemberQuery(filters: MemberFilters = {}): string {
  const params = new URLSearchParams();

  if (filters.search?.trim()) {
    params.set("search", filters.search.trim());
  }
  if (filters.sport?.trim()) {
    params.set("sport", filters.sport.trim());
  }
  if (filters.teamId) {
    params.set("teamId", filters.teamId);
  }
  if (filters.status) {
    params.set("status", filters.status);
  }

  const query = params.toString();
  return query ? `?${query}` : "";
}

export function fetchMembers(
  token: string,
  filters: MemberFilters = {},
  clubSlug?: string | null,
): Promise<Member[]> {
  return apiRequest(`/members${buildMemberQuery(filters)}`, { token, clubSlug });
}

export function fetchMember(
  id: string,
  token: string,
  clubSlug?: string | null,
): Promise<Member> {
  return apiRequest(`/members/${id}`, { token, clubSlug });
}

export function createMember(
  input: MemberInput,
  token: string,
  clubSlug?: string | null,
): Promise<Member> {
  return apiRequest("/members", {
    method: "POST",
    body: input,
    token,
    clubSlug,
  });
}

export function updateMember(
  id: string,
  input: Partial<MemberInput>,
  token: string,
  clubSlug?: string | null,
): Promise<Member> {
  return apiRequest(`/members/${id}`, {
    method: "PATCH",
    body: input,
    token,
    clubSlug,
  });
}

export type MeTeam = {
  id: string;
  name: string;
};

export type CoachRecord = {
  userId: string;
  phone: string;
  teamIds: string[];
};

export function fetchMeTeams(
  token: string,
  clubSlug?: string | null,
): Promise<MeTeam[]> {
  return apiRequest("/me/teams", { token, clubSlug });
}

export function fetchCoaches(
  token: string,
  clubSlug?: string | null,
): Promise<CoachRecord[]> {
  return apiRequest("/coaches", { token, clubSlug });
}

export function inviteCoach(
  phone: string,
  teamIds: string[],
  token: string,
  clubSlug?: string | null,
): Promise<CoachRecord> {
  return apiRequest("/coaches/invite", {
    method: "POST",
    body: { phone, teamIds },
    token,
    clubSlug,
  });
}

export function fetchEvents(
  token: string,
  clubSlug?: string | null,
  teamId?: string | null,
): Promise<ClubEvent[]> {
  const query = teamId ? `?teamId=${encodeURIComponent(teamId)}` : "";
  return apiRequest(`/events${query}`, { token, clubSlug });
}

export function fetchFeeTypes(
  token: string,
  clubSlug?: string | null,
): Promise<FeeType[]> {
  return apiRequest("/fee-types", { token, clubSlug });
}

export function fetchAnnouncements(
  token: string,
  clubSlug?: string | null,
): Promise<Announcement[]> {
  return apiRequest("/announcements", { token, clubSlug });
}

export function registerPushDevice(
  deviceToken: string,
  token: string,
  clubSlug?: string | null,
  platform?: "ios" | "android" | "unknown",
): Promise<void> {
  return apiRequest("/push/register-device", {
    method: "POST",
    body: { deviceToken, platform },
    token,
    clubSlug,
  });
}

export type AttendanceStatus = "present" | "absent" | "excused";

export type AttendanceRosterEntry = {
  memberId: string;
  memberName: string;
  rsvpStatus: string;
  suggestedStatus: AttendanceStatus | null;
  status: AttendanceStatus | null;
  clientTimestamp: string | null;
};

export type AttendanceRosterResponse = {
  eventId: string;
  locked: boolean;
  roster: AttendanceRosterEntry[];
};

export function fetchAttendanceRoster(
  eventId: string,
  token: string,
  clubSlug?: string | null,
): Promise<AttendanceRosterResponse> {
  return apiRequest(`/events/${eventId}/attendance-roster`, { token, clubSlug });
}

export function markAttendance(
  eventId: string,
  body: {
    memberId: string;
    status: AttendanceStatus;
    clientTimestamp: string;
  },
  token: string,
  clubSlug?: string | null,
): Promise<void> {
  return apiRequest(`/events/${eventId}/attendance`, {
    method: "PATCH",
    body,
    token,
    clubSlug,
  });
}

export type Invoice = {
  id: string;
  clubId: string;
  memberId: string;
  feeTypeId: string;
  amountJod: string;
  status: string;
  dueDate: string;
  referenceCode: string;
  markedPaidAt: string | null;
  confirmedAt: string | null;
};

export type FeeDashboardStats = {
  collectedJod: string;
  outstandingJod: string;
  overdueJod: string;
};

export function fetchInvoices(
  token: string,
  clubSlug?: string | null,
): Promise<Invoice[]> {
  return apiRequest("/invoices", { token, clubSlug });
}

export function fetchPendingInvoices(
  token: string,
  clubSlug?: string | null,
): Promise<Invoice[]> {
  return apiRequest("/invoices/pending", { token, clubSlug });
}

export function fetchFeeDashboardStats(
  token: string,
  clubSlug?: string | null,
): Promise<FeeDashboardStats> {
  return apiRequest("/invoices/dashboard-stats", { token, clubSlug });
}

export function confirmInvoice(
  invoiceId: string,
  token: string,
  clubSlug?: string | null,
): Promise<Invoice> {
  return apiRequest(`/invoices/${invoiceId}/confirm`, {
    method: "POST",
    token,
    clubSlug,
  });
}

export function rejectInvoice(
  invoiceId: string,
  token: string,
  clubSlug?: string | null,
): Promise<Invoice> {
  return apiRequest(`/invoices/${invoiceId}/reject`, {
    method: "POST",
    token,
    clubSlug,
  });
}

export function recordCashPayment(
  invoiceId: string,
  token: string,
  clubSlug?: string | null,
): Promise<Invoice> {
  return apiRequest(`/invoices/${invoiceId}/record-cash`, {
    method: "POST",
    token,
    clubSlug,
  });
}

export type ImportMemberRow = {
  name: string;
  dob: string;
  contactPhone: string;
  guardianPhone?: string | null;
  sport: string;
  status?: MemberStatus;
  teamNames?: string;
};

export type ImportMembersResult = {
  importedCount: number;
  errors: Array<{ row: number; field: string; message: string }>;
};

export function importMembers(
  rows: ImportMemberRow[],
  token: string,
  clubSlug?: string | null,
): Promise<ImportMembersResult> {
  return apiRequest("/members/import", {
    method: "POST",
    body: { rows },
    token,
    clubSlug,
  });
}

export type RegistrationLinkResponse = {
  token: string;
  urlPath: string;
  expiresAt: string;
};

export function createRegistrationLink(
  token: string,
  clubSlug?: string | null,
): Promise<RegistrationLinkResponse> {
  return apiRequest("/members/registration-links", {
    method: "POST",
    token,
    clubSlug,
  });
}

export async function exportMembersCsv(
  token: string,
  clubSlug?: string | null,
): Promise<string> {
  const slug = await resolveClubSlug(clubSlug);
  const headers: Record<string, string> = {
    Accept: "text/csv",
    Authorization: `Bearer ${token}`,
  };
  if (slug) {
    headers["X-Club-Slug"] = slug;
  }

  const baseUrl = slug ? getClubApiUrl(slug) : getApiBaseUrl();
  const response = await fetch(`${baseUrl}/members/export.csv`, { headers });

  if (!response.ok) {
    throw await parseError(response);
  }

  return response.text();
}

export type EventDetail = ClubEvent & {
  teamId: string | null;
  location: string | null;
  mapsUrl: string | null;
  startAtJordan?: string;
  endAtJordan?: string;
};

export type EventInput = {
  teamId?: string | null;
  type: "training" | "match" | "club_event";
  title: string;
  startAt: string;
  endAt: string;
  location?: string | null;
  mapsUrl?: string | null;
};

export function fetchEvent(
  id: string,
  token: string,
  clubSlug?: string | null,
): Promise<EventDetail> {
  return apiRequest(`/events/${id}`, { token, clubSlug });
}

export function createEvent(
  input: EventInput,
  token: string,
  clubSlug?: string | null,
): Promise<EventDetail> {
  return apiRequest("/events", {
    method: "POST",
    body: input,
    token,
    clubSlug,
  });
}

export type SeriesScope = "one" | "future" | "all";

export function updateEvent(
  id: string,
  input: EventInput,
  token: string,
  clubSlug?: string | null,
  scope: SeriesScope = "one",
): Promise<EventDetail[]> {
  const query = scope === "one" ? "" : `?scope=${scope}`;
  return apiRequest(`/events/${id}${query}`, {
    method: "PATCH",
    body: input,
    token,
    clubSlug,
  });
}

export function deleteEvent(
  id: string,
  token: string,
  clubSlug?: string | null,
  scope: SeriesScope = "one",
): Promise<{ deletedCount: number }> {
  const query = scope === "one" ? "" : `?scope=${scope}`;
  return apiRequest(`/events/${id}${query}`, {
    method: "DELETE",
    token,
    clubSlug,
  });
}

export type EventSeriesInput = EventInput & {
  seriesStart: string;
  seriesEnd: string;
  weekCount?: number;
};

export function createEventSeries(
  input: EventSeriesInput,
  token: string,
  clubSlug?: string | null,
): Promise<EventDetail[]> {
  return apiRequest("/events/series", {
    method: "POST",
    body: input,
    token,
    clubSlug,
  });
}

export type RsvpStatus = "going" | "not_going" | "maybe" | "no_response";

export function setStaffRsvp(
  eventId: string,
  memberId: string,
  status: RsvpStatus,
  token: string,
  clubSlug?: string | null,
): Promise<void> {
  return apiRequest(`/events/${eventId}/rsvp`, {
    method: "PATCH",
    body: { memberId, status },
    token,
    clubSlug,
  });
}

export type MemberAttendanceHistoryEntry = {
  eventId: string;
  eventTitle: string;
  startAt: string;
  status: AttendanceStatus;
  clientTimestamp: string;
};

export function fetchMemberAttendanceHistory(
  memberId: string,
  token: string,
  clubSlug?: string | null,
): Promise<{ memberId: string; history: MemberAttendanceHistoryEntry[] }> {
  return apiRequest(`/members/${memberId}/attendance-history`, {
    token,
    clubSlug,
  });
}

export function syncOfflineBatch(
  marks: Array<{
    eventId: string;
    memberId: string;
    status: AttendanceStatus;
    clientTimestamp: string;
  }>,
  token: string,
  clubSlug?: string | null,
): Promise<{ synced: number; dropped: number; code?: string }> {
  return apiRequest("/sync/offline-batch", {
    method: "POST",
    body: { marks },
    token,
    clubSlug,
  });
}

export type RsvpSummary = {
  going: number;
  notGoing: number;
  maybe: number;
  noResponse: number;
};

export function fetchRsvpSummary(
  eventId: string,
  token: string,
  clubSlug?: string | null,
): Promise<RsvpSummary> {
  return apiRequest(`/events/${eventId}/rsvp-summary`, { token, clubSlug });
}

export function createRsvpLink(
  eventId: string,
  memberId: string,
  token: string,
  clubSlug?: string | null,
): Promise<{ token: string; urlPath: string }> {
  return apiRequest(`/events/${eventId}/rsvp-links`, {
    method: "POST",
    body: { memberId },
    token,
    clubSlug,
  });
}

export type SyncRosterMember = {
  id: string;
  name: string;
  teamIds: string[];
};

export function fetchSyncRoster(
  token: string,
  clubSlug?: string | null,
): Promise<SyncRosterMember[]> {
  return apiRequest("/sync/roster", { token, clubSlug });
}

export function fetchSyncEvents(
  token: string,
  clubSlug?: string | null,
): Promise<ClubEvent[]> {
  return apiRequest("/sync/events", { token, clubSlug });
}

export type AnnouncementAudienceType = "club" | "team" | "members";

export function createAnnouncement(
  body: {
    audienceType: AnnouncementAudienceType;
    audienceRef?: string;
    teamId?: string;
    body: string;
  },
  token: string,
  clubSlug?: string | null,
): Promise<Announcement> {
  return apiRequest("/announcements", {
    method: "POST",
    body,
    token,
    clubSlug,
  });
}

export function fetchAnnouncementShareText(
  id: string,
  token: string,
  clubSlug?: string | null,
): Promise<{ text: string }> {
  return apiRequest(`/announcements/${id}/share-text`, { token, clubSlug });
}
