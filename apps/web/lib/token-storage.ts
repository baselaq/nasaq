const ACCESS_TOKEN_KEY = "nasaq.access-token";
const CLUB_SNAPSHOT_KEY = "nasaq.club-snapshot";

export type ClubSnapshot = {
  id: string;
  name: string;
  plan: string;
};

function canUseStorage(): boolean {
  return typeof window !== "undefined";
}

export async function getStoredAccessToken(): Promise<string | null> {
  if (!canUseStorage()) {
    return null;
  }

  return window.localStorage.getItem(ACCESS_TOKEN_KEY);
}

export async function setStoredAccessToken(token: string): Promise<void> {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.setItem(ACCESS_TOKEN_KEY, token);
}

export async function getStoredClubSnapshot(): Promise<ClubSnapshot | null> {
  if (!canUseStorage()) {
    return null;
  }

  const raw = window.localStorage.getItem(CLUB_SNAPSHOT_KEY);
  if (!raw) {
    return null;
  }

  return JSON.parse(raw) as ClubSnapshot;
}

export async function setStoredClubSnapshot(club: ClubSnapshot): Promise<void> {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.setItem(CLUB_SNAPSHOT_KEY, JSON.stringify(club));
}

export async function clearSessionStorage(): Promise<void> {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  window.localStorage.removeItem(CLUB_SNAPSHOT_KEY);
}
