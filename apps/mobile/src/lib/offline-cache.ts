import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  fetchSyncEvents,
  fetchSyncRoster,
  type ClubEvent,
  type SyncRosterMember,
} from "@/lib/api-client";

const ROSTER_KEY = "nasaq:offline:roster";
const EVENTS_KEY = "nasaq:offline:events";
const CACHED_AT_KEY = "nasaq:offline:cached-at";

export type OfflineCacheSnapshot = {
  roster: SyncRosterMember[];
  events: ClubEvent[];
  cachedAt: string;
};

export async function loadOfflineCache(): Promise<OfflineCacheSnapshot | null> {
  const [rosterRaw, eventsRaw, cachedAt] = await Promise.all([
    AsyncStorage.getItem(ROSTER_KEY),
    AsyncStorage.getItem(EVENTS_KEY),
    AsyncStorage.getItem(CACHED_AT_KEY),
  ]);

  if (!rosterRaw || !eventsRaw || !cachedAt) {
    return null;
  }

  return {
    roster: JSON.parse(rosterRaw) as SyncRosterMember[],
    events: JSON.parse(eventsRaw) as ClubEvent[],
    cachedAt,
  };
}

export async function refreshOfflineCache(
  token: string,
  clubSlug?: string | null,
): Promise<OfflineCacheSnapshot> {
  const [roster, events] = await Promise.all([
    fetchSyncRoster(token, clubSlug),
    fetchSyncEvents(token, clubSlug),
  ]);
  const cachedAt = new Date().toISOString();

  await Promise.all([
    AsyncStorage.setItem(ROSTER_KEY, JSON.stringify(roster)),
    AsyncStorage.setItem(EVENTS_KEY, JSON.stringify(events)),
    AsyncStorage.setItem(CACHED_AT_KEY, cachedAt),
  ]);

  return { roster, events, cachedAt };
}

export async function clearOfflineCache(): Promise<void> {
  await Promise.all([
    AsyncStorage.removeItem(ROSTER_KEY),
    AsyncStorage.removeItem(EVENTS_KEY),
    AsyncStorage.removeItem(CACHED_AT_KEY),
  ]);
}
