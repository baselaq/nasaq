const OWNER_TOKEN_KEY = "nasaq.owner-token";
const ACTIVE_CLUB_KEY = "nasaq.owner-active-club";

export type OwnerClubSnapshot = {
  id: string;
  name: string;
  plan: string;
};

function canUseStorage(): boolean {
  return typeof window !== "undefined";
}

export async function getOwnerAccessToken(): Promise<string | null> {
  if (!canUseStorage()) {
    return null;
  }

  return window.sessionStorage.getItem(OWNER_TOKEN_KEY);
}

export async function setOwnerAccessToken(token: string): Promise<void> {
  if (!canUseStorage()) {
    return;
  }

  window.sessionStorage.setItem(OWNER_TOKEN_KEY, token);
}

export async function clearOwnerSession(): Promise<void> {
  if (!canUseStorage()) {
    return;
  }

  window.sessionStorage.removeItem(OWNER_TOKEN_KEY);
  window.sessionStorage.removeItem(ACTIVE_CLUB_KEY);
}

export async function getActiveOwnerClub(): Promise<OwnerClubSnapshot | null> {
  if (!canUseStorage()) {
    return null;
  }

  const raw = window.sessionStorage.getItem(ACTIVE_CLUB_KEY);
  if (!raw) {
    return null;
  }

  return JSON.parse(raw) as OwnerClubSnapshot;
}

export async function setActiveOwnerClub(club: OwnerClubSnapshot): Promise<void> {
  if (!canUseStorage()) {
    return;
  }

  window.sessionStorage.setItem(ACTIVE_CLUB_KEY, JSON.stringify(club));
}
