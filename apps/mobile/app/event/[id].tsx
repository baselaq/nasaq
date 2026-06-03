import { useCallback, useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import { Redirect, router, useLocalSearchParams } from "expo-router";
import {
  ApiError,
  createRsvpLink,
  fetchEvent,
  fetchMembers,
  fetchRsvpSummary,
  setStaffRsvp,
  type EventDetail,
  type Member,
  type RsvpStatus,
  type RsvpSummary,
} from "@/lib/api-client";
import { getWebAppUrl } from "@/lib/api-config";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/ui/error-banner";
import { ScreenContainer } from "@/components/ui/screen-container";
import { ScreenHeader } from "@/components/ui/screen-header";
import { useI18n } from "@/i18n/i18n-context";
import { colors, radius, spacing } from "@/theme/tokens";

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { status, accessToken, selectedClub } = useAuth();
  const { t, isRtl } = useI18n();
  const [event, setEvent] = useState<EventDetail | null>(null);
  const [summary, setSummary] = useState<RsvpSummary | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [error, setError] = useState<string | null>(null);

  const textAlign = isRtl ? "right" : "left";

  const load = useCallback(async () => {
    if (!accessToken || !id) {
      return;
    }

    setError(null);
    try {
      const [eventRow, summaryRow] = await Promise.all([
        fetchEvent(id, accessToken, selectedClub?.slug),
        fetchRsvpSummary(id, accessToken, selectedClub?.slug),
      ]);
      setEvent(eventRow);
      setSummary(summaryRow);

      const roster = await fetchMembers(
        accessToken,
        { teamId: eventRow.teamId ?? undefined, status: "active" },
        selectedClub?.slug,
      );
      setMembers(roster);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : t("genericError"));
    }
  }, [accessToken, id, selectedClub?.slug, t]);

  useEffect(() => {
    void load();
  }, [load]);

  if (status === "unauthenticated") {
    return <Redirect href="/login" />;
  }

  if (!id) {
    return <Redirect href="/(tabs)/events" />;
  }

  async function overrideRsvp(memberId: string, status: RsvpStatus) {
    if (!accessToken) {
      return;
    }

    try {
      await setStaffRsvp(id, memberId, status, accessToken, selectedClub?.slug);
      await load();
    } catch (caught) {
      Alert.alert(
        caught instanceof ApiError ? caught.message : t("genericError"),
      );
    }
  }

  async function copyRsvpForMember(memberId: string) {
    if (!accessToken) {
      return;
    }

    try {
      const link = await createRsvpLink(
        id,
        memberId,
        accessToken,
        selectedClub?.slug,
      );
      const url = `${getWebAppUrl()}${link.urlPath}`;
      await Clipboard.setStringAsync(url);
      Alert.alert(t("rsvpLinkCopied"));
    } catch (caught) {
      Alert.alert(
        caught instanceof ApiError ? caught.message : t("genericError"),
      );
    }
  }

  return (
    <ScreenContainer>
      <ScreenHeader title={t("eventDetailTitle")} />
      {error ? <ErrorBanner message={error} /> : null}
      {event ? (
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={[styles.title, { textAlign }]}>{event.title}</Text>
          <Text style={[styles.meta, { textAlign }]}>
            {event.startAtJordan ?? new Date(event.startAt).toLocaleString()}
          </Text>
          {event.location ? (
            <Text style={[styles.meta, { textAlign }]}>{event.location}</Text>
          ) : null}

          {summary ? (
            <View style={styles.card}>
              <Text style={[styles.cardTitle, { textAlign }]}>
                {t("rsvpSummaryTitle")}
              </Text>
              <Text style={{ textAlign }}>
                {t("rsvpGoing")}: {summary.going} · {t("rsvpNotGoing")}:{" "}
                {summary.notGoing}
              </Text>
              <Text style={{ textAlign }}>
                {t("rsvpMaybe")}: {summary.maybe} · {t("rsvpNoResponse")}:{" "}
                {summary.noResponse}
              </Text>
            </View>
          ) : null}

          <Button
            label={t("attendanceMark")}
            onPress={() => {
              router.push({
                pathname: "/event-attendance",
                params: { eventId: id },
              });
            }}
          />

          <Button
            label={t("eventEditTitle")}
            variant="ghost"
            onPress={() => {
              router.push({ pathname: "/event-form", params: { eventId: id } });
            }}
          />

          <Text style={[styles.cardTitle, { textAlign }]}>{t("rsvpOverride")}</Text>
          {members.length === 0 ? (
            <Text style={[styles.meta, { textAlign }]}>{t("copyRsvpLinkHint")}</Text>
          ) : (
            members.map((member) => (
              <View key={member.id} style={styles.memberRow}>
                <Text style={{ textAlign }}>{member.name}</Text>
                <View style={styles.rsvpActions}>
                  {(["going", "not_going", "maybe", "no_response"] as RsvpStatus[]).map(
                    (status) => (
                      <Pressable
                        key={status}
                        accessibilityRole="button"
                        onPress={() => {
                          void overrideRsvp(member.id, status);
                        }}
                        style={styles.rsvpChip}
                      >
                        <Text style={styles.rsvpChipText}>
                          {status === "going"
                            ? t("rsvpGoing")
                            : status === "not_going"
                              ? t("rsvpNotGoing")
                              : status === "maybe"
                                ? t("rsvpMaybe")
                                : t("rsvpNoResponse")}
                        </Text>
                      </Pressable>
                    ),
                  )}
                </View>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    void copyRsvpForMember(member.id);
                  }}
                >
                  <Text style={[styles.linkAction, { textAlign }]}>{t("copyRsvpLink")}</Text>
                </Pressable>
              </View>
            ))
          )}
        </ScrollView>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md, paddingBottom: spacing.xl },
  title: { fontSize: 20, fontWeight: "700", color: colors.text },
  meta: { color: colors.textMuted },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    padding: spacing.md,
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTitle: { fontWeight: "700", color: colors.text },
  memberRow: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderCurve: "continuous",
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  rsvpActions: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
  rsvpChip: {
    backgroundColor: colors.background,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rsvpChipText: { fontSize: 12, color: colors.text },
  linkAction: { color: colors.primary, fontWeight: "600" },
});
