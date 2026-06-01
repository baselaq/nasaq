import { useCallback, useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Redirect } from "expo-router";
import { fetchEvents, type ClubEvent } from "@/lib/api-client";
import { TeamSwitcher } from "@/components/team-switcher";
import { useAuth } from "@/lib/auth-context";
import { useTeamScope } from "@/lib/team-context";
import { ScreenContainer } from "@/components/ui/screen-container";
import { ScreenHeader } from "@/components/ui/screen-header";
import { useI18n } from "@/i18n/i18n-context";
import { colors, spacing } from "@/theme/tokens";

export default function EventsScreen() {
  const { status, accessToken, selectedClub } = useAuth();
  const { activeTeamId } = useTeamScope();
  const { t, isRtl } = useI18n();
  const [events, setEvents] = useState<ClubEvent[]>([]);

  const loadEvents = useCallback(async () => {
    if (!accessToken) {
      return;
    }

    const rows = await fetchEvents(
      accessToken,
      selectedClub?.slug,
      activeTeamId,
    );
    setEvents(rows);
  }, [accessToken, activeTeamId, selectedClub?.slug]);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  if (status === "unauthenticated") {
    return <Redirect href="/login" />;
  }

  const textAlign = isRtl ? "right" : "left";

  return (
    <ScreenContainer>
      <ScreenHeader title={t("eventsTitle")} />
      <TeamSwitcher />
      <ScrollView contentContainerStyle={styles.list}>
        {events.map((event) => (
          <View key={event.id} style={styles.card}>
            <Text style={[styles.title, { textAlign }]}>{event.title}</Text>
            <Text style={[styles.meta, { textAlign }]}>
              {new Date(event.startAt).toLocaleString()}
            </Text>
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
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    gap: spacing.xs,
  },
  title: { fontSize: 16, fontWeight: "600", color: colors.text },
  meta: { fontSize: 13, color: colors.textMuted },
});
