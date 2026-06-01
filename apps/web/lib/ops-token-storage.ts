const OPS_TOKEN_KEY = "nasaq.ops-token";
const OPS_ACTIVE_CLUB_KEY = "nasaq.ops-active-club";
const LEGACY_TOKEN_KEY = "nasaq.owner-token";
const LEGACY_ACTIVE_CLUB_KEY = "nasaq.owner-active-club";

export type OpsClubSnapshot = {
  id: string;
  name: string;
  slug: string;
  plan: string;
  status?: string;
};

function canUseStorage(): boolean {
  return typeof window !== "undefined";
}

function parseClubSnapshot(raw: string): OpsClubSnapshot | null {
  try {
    const parsed = JSON.parse(raw) as OpsClubSnapshot;
    if (
      typeof parsed.id !== "string" ||
      typeof parsed.name !== "string" ||
      typeof parsed.slug !== "string" ||
      typeof parsed.plan !== "string"
    ) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export async function getOpsAccessToken(): Promise<string | null> {
  if (!canUseStorage()) {
    return null;
  }

  const token =
    window.sessionStorage.getItem(OPS_TOKEN_KEY) ??
    window.sessionStorage.getItem(LEGACY_TOKEN_KEY);

  if (token && !window.sessionStorage.getItem(OPS_TOKEN_KEY)) {
    window.sessionStorage.setItem(OPS_TOKEN_KEY, token);
    window.sessionStorage.removeItem(LEGACY_TOKEN_KEY);
  }

  return token;
}

export async function setOpsAccessToken(token: string): Promise<void> {
  if (!canUseStorage()) {
    return;
  }

  window.sessionStorage.setItem(OPS_TOKEN_KEY, token);
  window.sessionStorage.removeItem(LEGACY_TOKEN_KEY);
}

export async function clearOpsSession(): Promise<void> {
  if (!canUseStorage()) {
    return;
  }

  window.sessionStorage.removeItem(OPS_TOKEN_KEY);
  window.sessionStorage.removeItem(OPS_ACTIVE_CLUB_KEY);
  window.sessionStorage.removeItem(LEGACY_TOKEN_KEY);
  window.sessionStorage.removeItem(LEGACY_ACTIVE_CLUB_KEY);
}

export async function getActiveOpsClub(): Promise<OpsClubSnapshot | null> {
  if (!canUseStorage()) {
    return null;
  }

  const raw =
    window.sessionStorage.getItem(OPS_ACTIVE_CLUB_KEY) ??
    window.sessionStorage.getItem(LEGACY_ACTIVE_CLUB_KEY);

  if (!raw) {
    return null;
  }

  const parsed = parseClubSnapshot(raw);
  if (!parsed) {
    window.sessionStorage.removeItem(OPS_ACTIVE_CLUB_KEY);
    window.sessionStorage.removeItem(LEGACY_ACTIVE_CLUB_KEY);
    return null;
  }

  if (!window.sessionStorage.getItem(OPS_ACTIVE_CLUB_KEY)) {
    await setActiveOpsClub(parsed);
    window.sessionStorage.removeItem(LEGACY_ACTIVE_CLUB_KEY);
  }

  return parsed;
}

export async function setActiveOpsClub(club: OpsClubSnapshot): Promise<void> {
  if (!canUseStorage()) {
    return;
  }

  window.sessionStorage.setItem(OPS_ACTIVE_CLUB_KEY, JSON.stringify(club));
  window.sessionStorage.removeItem(LEGACY_ACTIVE_CLUB_KEY);
}

export async function clearActiveOpsClub(): Promise<void> {
  if (!canUseStorage()) {
    return;
  }

  window.sessionStorage.removeItem(OPS_ACTIVE_CLUB_KEY);
  window.sessionStorage.removeItem(LEGACY_ACTIVE_CLUB_KEY);
}
