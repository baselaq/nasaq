import * as SecureStore from "expo-secure-store";

const ACCESS_TOKEN_KEY = "nasaq.access-token";
const CLUB_SNAPSHOT_KEY = "nasaq.club-snapshot";
const CLUB_SLUG_KEY = "nasaq.club-slug";

export type ClubSnapshot = {
  slug: string;
  name: string;
  city?: string | null;
  logoUrl?: string | null;
};

export async function getStoredAccessToken(): Promise<string | null> {
  return SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
}

export async function setStoredAccessToken(token: string): Promise<void> {
  await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, token);
}

export async function clearStoredAccessToken(): Promise<void> {
  await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
}

export async function getStoredClubSlug(): Promise<string | null> {
  return SecureStore.getItemAsync(CLUB_SLUG_KEY);
}

export async function setStoredClubSlug(slug: string): Promise<void> {
  await SecureStore.setItemAsync(CLUB_SLUG_KEY, slug);
}

export async function clearStoredClubSlug(): Promise<void> {
  await SecureStore.deleteItemAsync(CLUB_SLUG_KEY);
}

export async function getStoredClubSnapshot(): Promise<ClubSnapshot | null> {
  const raw = await SecureStore.getItemAsync(CLUB_SNAPSHOT_KEY);
  if (!raw) {
    return null;
  }

  return JSON.parse(raw) as ClubSnapshot;
}

export async function setStoredClubSnapshot(club: ClubSnapshot): Promise<void> {
  await SecureStore.setItemAsync(CLUB_SNAPSHOT_KEY, JSON.stringify(club));
  await setStoredClubSlug(club.slug);
}

export async function clearStoredClubSnapshot(): Promise<void> {
  await SecureStore.deleteItemAsync(CLUB_SNAPSHOT_KEY);
}

export async function clearSessionStorage(): Promise<void> {
  await Promise.all([
    clearStoredAccessToken(),
    clearStoredClubSnapshot(),
    clearStoredClubSlug(),
  ]);
}
