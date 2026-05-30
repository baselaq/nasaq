import * as SecureStore from "expo-secure-store";

const ACCESS_TOKEN_KEY = "nasaq.access-token";
const CLUB_SNAPSHOT_KEY = "nasaq.club-snapshot";

export type ClubSnapshot = {
  id: string;
  name: string;
  plan: string;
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

export async function getStoredClubSnapshot(): Promise<ClubSnapshot | null> {
  const raw = await SecureStore.getItemAsync(CLUB_SNAPSHOT_KEY);
  if (!raw) {
    return null;
  }

  return JSON.parse(raw) as ClubSnapshot;
}

export async function setStoredClubSnapshot(club: ClubSnapshot): Promise<void> {
  await SecureStore.setItemAsync(CLUB_SNAPSHOT_KEY, JSON.stringify(club));
}

export async function clearStoredClubSnapshot(): Promise<void> {
  await SecureStore.deleteItemAsync(CLUB_SNAPSHOT_KEY);
}

export async function clearSessionStorage(): Promise<void> {
  await clearStoredAccessToken();
  await clearStoredClubSnapshot();
}
