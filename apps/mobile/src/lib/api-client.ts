import { getApiBaseUrl } from "./api-config";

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

  const response = await fetch(`${getApiBaseUrl()}${path}`, {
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
  requiresClubSetup: boolean;
};

export type BootstrapClubResponse = {
  accessToken: string;
  club: {
    id: string;
    name: string;
    plan: string;
  };
};

export type MeResponse = {
  userId: string;
  clubId?: string;
  role: string;
};

export function sendOtp(phone: string): Promise<{ ok: true }> {
  return apiRequest("/auth/otp/send", {
    method: "POST",
    body: { phone },
  });
}

export function verifyOtp(
  phone: string,
  code: string,
): Promise<VerifyOtpResponse> {
  return apiRequest("/auth/otp/verify", {
    method: "POST",
    body: { phone, code },
  });
}

export function bootstrapClub(
  name: string,
  token: string,
): Promise<BootstrapClubResponse> {
  return apiRequest("/clubs/bootstrap", {
    method: "POST",
    body: { name },
    token,
  });
}

export function fetchMe(token: string): Promise<MeResponse> {
  return apiRequest("/me", { token });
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

export type DashboardResponse = {
  stats: {
    membersCount: number;
    upcomingEventsCount: number;
    outstandingFeesCount: number;
  };
  checklist: DashboardChecklistItem[];
};

export function fetchTeams(token: string): Promise<Team[]> {
  return apiRequest("/teams", { token });
}

export function createTeam(name: string, token: string): Promise<Team> {
  return apiRequest("/teams", {
    method: "POST",
    body: { name },
    token,
  });
}

export function updateTeam(
  id: string,
  name: string,
  token: string,
): Promise<Team> {
  return apiRequest(`/teams/${id}`, {
    method: "PATCH",
    body: { name },
    token,
  });
}

export function deleteTeam(id: string, token: string): Promise<void> {
  return apiRequest(`/teams/${id}`, {
    method: "DELETE",
    token,
  });
}

export function fetchDashboard(token: string): Promise<DashboardResponse> {
  return apiRequest("/dashboard", { token });
}

export function dismissChecklistItem(
  itemId: string,
  token: string,
): Promise<DashboardResponse> {
  return apiRequest("/dashboard/checklist", {
    method: "PATCH",
    body: { itemId },
    token,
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
): Promise<Member[]> {
  return apiRequest(`/members${buildMemberQuery(filters)}`, { token });
}

export function fetchMember(id: string, token: string): Promise<Member> {
  return apiRequest(`/members/${id}`, { token });
}

export function createMember(
  input: MemberInput,
  token: string,
): Promise<Member> {
  return apiRequest("/members", {
    method: "POST",
    body: input,
    token,
  });
}

export function updateMember(
  id: string,
  input: Partial<MemberInput>,
  token: string,
): Promise<Member> {
  return apiRequest(`/members/${id}`, {
    method: "PATCH",
    body: input,
    token,
  });
}
