import { useCallback, useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Redirect, router } from "expo-router";
import { fetchEvents, type ClubEvent } from "@/lib/api-client";
import { OfflineBanner } from "@/components/offline-banner";
import { TeamSwitcher } from "@/components/team-switcher";
import { useAuth } from "@/lib/auth-context";
import { useNetworkStatus } from "@/hooks/use-network-status";
import { useTeamScope } from "@/lib/team-context";
import {
  loadOfflineCache,
  refreshOfflineCache,
} from "@/lib/offline-cache";
import { Button } from "@/components/ui/button";
import { ScreenContainer } from "@/components/ui/screen-container";
import { ScreenHeader } from "@/components/ui/screen-header";
import { useI18n } from "@/i18n/i18n-context";
import { colors, spacing } from "@/theme/tokens";

function groupEventsByDay(events: ClubEvent[]): Array<{ day: string; items: ClubEvent[] }> {
  const map = new Map<string, ClubEvent[]>();
  for (const event of events) {
    const day = event.startAtJordan ?? new Date(event.startAt).toLocaleDateString();
    const bucket = map.get(day) ?? [];
    bucket.push(event);
    map.set(day, bucket);
  }

  return [...map.entries()].map(([day, items]) => ({ day, items }));
}

export default function EventsScreen() {
  const { status, accessToken, selectedClub } = useAuth();
  const { activeTeamId } = useTeamScope();
  const { isOnline } = useNetworkStatus();
  const { t, isRtl } = useI18n();
  const [events, setEvents] = useState<ClubEvent[]>([]);
  const [cachedAt, setCachedAt] = useState<string | null>(null);

  const loadEvents = useCallback(async () => {
    if (!accessToken) {
      return;
    }

    if (!isOnline) {
      const cache = await loadOfflineCache();
      if (cache) {
        setEvents(cache.events);
        setCachedAt(cache.cachedAt);
      }
      return;
    }

    try {
      const rows = await fetchEvents(
        accessToken,
        selectedClub?.slug,
        activeTeamId,
      );
      const sorted = [...rows].sort(
        (left, right) =>
          new Date(left.startAt).getTime() - new Date(right.startAt).getTime(),
      );
      setEvents(sorted);
      setCachedAt(null);
      const snapshot = await refreshOfflineCache(accessToken, selectedClub?.slug);
      setCachedAt(snapshot.cachedAt);
    } catch {
      const cache = await loadOfflineCache();
      setEvents(cache?.events ?? []);
      setCachedAt(cache?.cachedAt ?? null);
    }
  }, [accessToken, activeTeamId, isOnline, selectedClub?.slug]);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  if (status === "unauthenticated") {
    return <Redirect href="/login" />;
  }

  const textAlign = isRtl ? "right" : "left";
  const sections = useMemo(() => groupEventsByDay(events), [events]);

  return (
    <ScreenContainer>
      <ScreenHeader title={t("eventsTitle")} />
      <TeamSwitcher />
      {!isOnline && cachedAt ? (
        <OfflineBanner cachedAt={cachedAt} />
      ) : null}
      <Button
        label={t("eventCreateTitle")}
        onPress={() => {
          router.push("/event-form");
        }}
      />
      <ScrollView contentContainerStyle={styles.list}>
        {sections.map((section) => (
          <View key={section.day} style={styles.section}>
            <Text style={[styles.dayHeading, { textAlign }]}>{section.day}</Text>
            {section.items.map((event) => (
              <Pressable
                key={event.id}
                accessibilityRole="button"
                onPress={() => {
                  router.push({ pathname: "/event/[id]", params: { id: event.id } });
                }}
                style={styles.card}
              >
                <Text style={[styles.title, { textAlign }]}>{event.title}</Text>
                <Text style={[styles.meta, { textAlign }]}>
                  {event.startAtJordan ?? new Date(event.startAt).toLocaleString()}
                </Text>
              </Pressable>
            ))}
          </View>
        ))}
        {events.length === 0 ? (
          <Text style={[styles.meta, { textAlign }]}>{t("eventsEmpty")}</Text>
        ) : null}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md, paddingBottom: spacing.xl },
  section: { gap: spacing.sm },
  dayHeading: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.textMuted,
    textTransform: "uppercase",
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    gap: spacing.xs,
  },
  title: { fontSize: 16, fontWeight: "600", color: colors.text },
  meta: { fontSize: 13, color: colors.textMuted },
});
