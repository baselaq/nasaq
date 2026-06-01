import { getApiBaseUrl } from "./api-config";
import { getClubSlugForApi } from "./club-host";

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
  clubId?: string | null;
  clubSlug?: string | null;
};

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

  if (options.clubId) {
    headers["X-Club-Id"] = options.clubId;
  }

  const clubSlug = options.clubSlug ?? getClubSlugForApi();
  if (clubSlug) {
    headers["X-Club-Slug"] = clubSlug;
  }

  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    method: options.method ?? "GET",
    headers,
    cache: "no-store",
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

export function fetchMe(token: string): Promise<MeResponse> {
  return apiRequest("/me", { token });
}

export type ClubStatus =
  | "draft"
  | "provisioning"
  | "provisioning_failed"
  | "pending_super_admin"
  | "pending_go_live"
  | "active"
  | "suspended"
  | "archived";

export type OpsClubSummary = {
  id: string;
  name: string;
  slug: string;
  status: ClubStatus;
  plan: string;
  memberCount: number;
  teamCount: number;
  createdAt: string;
};

export type OpsClub = {
  id: string;
  name: string;
  slug: string;
  status: ClubStatus;
  plan: string;
  primarySport: string | null;
  city: string | null;
  cliqAlias: string | null;
  logoUrl: string | null;
  listedInPicker: boolean;
  inviteCode: string | null;
  provisioningError: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CreateOpsClubInput = {
  name: string;
  slug?: string;
};

export type UpdateOpsClubProfileInput = {
  name?: string;
  slug?: string;
  plan?: "free" | "standard";
  primarySport?: string;
  city?: string;
  cliqAlias?: string;
  listedInPicker?: boolean;
  logoUrl?: string | null;
};

export function loginOps(password: string): Promise<{ accessToken: string }> {
  return apiRequest("/owner/login", {
    method: "POST",
    body: { password },
  });
}

/** @deprecated Use loginOps */
export const loginOwner = loginOps;

export type FetchOpsClubsOptions = {
  search?: string;
  status?: ClubStatus[];
};

export function fetchOpsClubs(
  token: string,
  options: FetchOpsClubsOptions = {},
): Promise<OpsClubSummary[]> {
  const params = new URLSearchParams();
  if (options.search?.trim()) {
    params.set("search", options.search.trim());
  }
  for (const status of options.status ?? []) {
    params.append("status", status);
  }

  const query = params.size > 0 ? `?${params.toString()}` : "";
  return apiRequest(`/ops/clubs${query}`, { token });
}

export function fetchOpsClub(token: string, clubId: string): Promise<OpsClub> {
  return apiRequest(`/ops/clubs/${clubId}`, { token });
}

export function createOpsClub(
  input: CreateOpsClubInput,
  token: string,
): Promise<OpsClub> {
  return apiRequest("/ops/clubs", {
    method: "POST",
    body: input,
    token,
  });
}

export function retryOpsProvisioning(
  clubId: string,
  token: string,
): Promise<{ id: string; status: string }> {
  return apiRequest(`/ops/clubs/${clubId}/retry-provisioning`, {
    method: "POST",
    token,
  });
}

export function assignOpsSuperAdmin(
  clubId: string,
  phone: string,
  token: string,
): Promise<OpsClub> {
  return apiRequest(`/ops/clubs/${clubId}/super-admin`, {
    method: "POST",
    body: { phone },
    token,
  });
}

export function updateOpsClubProfile(
  clubId: string,
  input: UpdateOpsClubProfileInput,
  token: string,
): Promise<OpsClub> {
  return apiRequest(`/ops/clubs/${clubId}/profile`, {
    method: "PATCH",
    body: input,
    token,
  });
}

export function goLiveOpsClub(clubId: string, token: string): Promise<OpsClub> {
  return apiRequest(`/ops/clubs/${clubId}/go-live`, {
    method: "POST",
    token,
  });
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

export type DashboardResponse = {
  stats: {
    membersCount: number;
    upcomingEventsCount: number;
    outstandingFeesCount: number;
  };
  checklist: DashboardChecklistItem[];
};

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

type ClubScopedOptions = {
  token: string;
  clubId?: string | null;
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

export function fetchTeams({ token, clubId }: ClubScopedOptions): Promise<Team[]> {
  return apiRequest("/teams", { token, clubId });
}

export function createTeam(
  name: string,
  { token, clubId }: ClubScopedOptions,
): Promise<Team> {
  return apiRequest("/teams", {
    method: "POST",
    body: { name },
    token,
    clubId,
  });
}

export function updateTeam(
  id: string,
  name: string,
  { token, clubId }: ClubScopedOptions,
): Promise<Team> {
  return apiRequest(`/teams/${id}`, {
    method: "PATCH",
    body: { name },
    token,
    clubId,
  });
}

export function deleteTeam(
  id: string,
  { token, clubId }: ClubScopedOptions,
): Promise<void> {
  return apiRequest(`/teams/${id}`, {
    method: "DELETE",
    token,
    clubId,
  });
}

export function fetchDashboard({
  token,
  clubId,
}: ClubScopedOptions): Promise<DashboardResponse> {
  return apiRequest("/dashboard", { token, clubId });
}

export function dismissChecklistItem(
  itemId: string,
  { token, clubId }: ClubScopedOptions,
): Promise<DashboardResponse> {
  return apiRequest("/dashboard/checklist", {
    method: "PATCH",
    body: { itemId },
    token,
    clubId,
  });
}

export function fetchMembers(
  { token, clubId }: ClubScopedOptions,
  filters: MemberFilters = {},
): Promise<Member[]> {
  return apiRequest(`/members${buildMemberQuery(filters)}`, { token, clubId });
}

export function fetchMember(
  id: string,
  { token, clubId }: ClubScopedOptions,
): Promise<Member> {
  return apiRequest(`/members/${id}`, { token, clubId });
}

export function createMember(
  input: MemberInput,
  { token, clubId }: ClubScopedOptions,
): Promise<Member> {
  return apiRequest("/members", {
    method: "POST",
    body: input,
    token,
    clubId,
  });
}

export function updateMember(
  id: string,
  input: Partial<MemberInput>,
  { token, clubId }: ClubScopedOptions,
): Promise<Member> {
  return apiRequest(`/members/${id}`, {
    method: "PATCH",
    body: input,
    token,
    clubId,
  });
}

/** @deprecated Use fetchTeams({ token, clubId }) */
export function fetchOwnerTeams(
  token: string,
  clubId: string,
): Promise<Array<{ id: string; name: string }>> {
  return fetchTeams({ token, clubId });
}

export type WaitlistEntry = {
  id: string;
  name: string;
  phone: string;
  clubName: string;
  status: "pending" | "approved" | "rejected";
  inviteToken?: string | null;
  createdAt: string;
};

export type UpgradeRequest = {
  id: string;
  clubId: string;
  status: "pending" | "approved" | "rejected";
  requestedAt: string;
  resolvedAt?: string | null;
  rejectReason?: string | null;
  club?: {
    id: string;
    name: string;
    slug: string;
    plan: string;
  };
};

export function submitWaitlist(input: {
  name: string;
  phone: string;
  clubName: string;
}): Promise<WaitlistEntry> {
  return apiRequest("/platform/waitlist", {
    method: "POST",
    body: input,
  });
}

export function fetchOpsWaitlist(
  token: string,
  status: "pending" | "approved" | "rejected" = "pending",
): Promise<WaitlistEntry[]> {
  return apiRequest(`/ops/waitlist?status=${status}`, { token });
}

export function approveOpsWaitlistEntry(
  id: string,
  token: string,
): Promise<WaitlistEntry> {
  return apiRequest(`/ops/waitlist/${id}/approve`, {
    method: "POST",
    token,
  });
}

export function rejectOpsWaitlistEntry(
  id: string,
  token: string,
): Promise<WaitlistEntry> {
  return apiRequest(`/ops/waitlist/${id}/reject`, {
    method: "POST",
    token,
  });
}

export function fetchOpsUpgradeRequests(
  token: string,
  status: "pending" | "approved" | "rejected" = "pending",
): Promise<UpgradeRequest[]> {
  return apiRequest(`/ops/upgrade-requests?status=${status}`, { token });
}

export function approveOpsUpgradeRequest(
  id: string,
  token: string,
): Promise<UpgradeRequest> {
  return apiRequest(`/ops/upgrade-requests/${id}/approve`, {
    method: "POST",
    token,
  });
}

export function rejectOpsUpgradeRequest(
  id: string,
  token: string,
  reason?: string,
): Promise<UpgradeRequest> {
  return apiRequest(`/ops/upgrade-requests/${id}/reject`, {
    method: "POST",
    body: reason ? { reason } : {},
    token,
  });
}
