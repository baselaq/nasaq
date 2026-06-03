import { useCallback, useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Redirect, router, useLocalSearchParams } from "expo-router";
import {
  ApiError,
  fetchAttendanceRoster,
  markAttendance,
  type AttendanceRosterEntry,
  type AttendanceStatus,
} from "@/lib/api-client";
import { OfflineBanner } from "@/components/offline-banner";
import { useAuth } from "@/lib/auth-context";
import { useNetworkStatus } from "@/hooks/use-network-status";
import { enqueueAttendanceMark, flushAttendanceQueue } from "@/lib/offline-attendance-queue";
import { loadOfflineCache } from "@/lib/offline-cache";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/ui/error-banner";
import { ScreenContainer } from "@/components/ui/screen-container";
import { ScreenHeader } from "@/components/ui/screen-header";
import { useI18n } from "@/i18n/i18n-context";
import { colors, radius, spacing } from "@/theme/tokens";

const STATUSES: AttendanceStatus[] = ["present", "absent", "excused"];

export default function EventAttendanceScreen() {
  const { eventId } = useLocalSearchParams<{ eventId: string }>();
  const { status, accessToken, selectedClub } = useAuth();
  const { isOnline } = useNetworkStatus();
  const { t, isRtl } = useI18n();
  const [roster, setRoster] = useState<AttendanceRosterEntry[]>([]);
  const [locked, setLocked] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cachedAt, setCachedAt] = useState<string | null>(null);
  const [pendingMarks, setPendingMarks] = useState(0);

  const textAlign = isRtl ? "right" : "left";
  const rowDirection = isRtl ? "row-reverse" : "row";

  const loadRoster = useCallback(async () => {
    if (!accessToken || !eventId) {
      return;
    }

    setError(null);

    if (!isOnline) {
      const cache = await loadOfflineCache();
      setCachedAt(cache?.cachedAt ?? null);
      setError(t("offlineBannerTitle"));
      return;
    }

    try {
      const data = await fetchAttendanceRoster(
        eventId,
        accessToken,
        selectedClub?.slug,
      );
      setRoster(data.roster);
      setLocked(data.locked);
      setCachedAt(null);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : t("genericError"));
    }
  }, [accessToken, eventId, isOnline, selectedClub?.slug, t]);

  useEffect(() => {
    void loadRoster();
  }, [loadRoster]);

  useEffect(() => {
    if (!isOnline || !accessToken) {
      return;
    }

    void flushAttendanceQueue(accessToken, selectedClub?.slug).then((result) => {
      if (result.dropped > 0) {
        Alert.alert(t("attendanceSyncDropped"));
      }
      if (result.synced > 0) {
        void loadRoster();
      }
    });
  }, [accessToken, isOnline, loadRoster, selectedClub?.slug, t]);

  if (status === "unauthenticated") {
    return <Redirect href="/login" />;
  }

  if (!eventId) {
    return <Redirect href="/(tabs)/events" />;
  }

  async function handleMark(memberId: string, nextStatus: AttendanceStatus) {
    if (locked) {
      return;
    }

    const clientTimestamp = new Date().toISOString();

    if (!isOnline) {
      await enqueueAttendanceMark({
        eventId,
        memberId,
        status: nextStatus,
        clientTimestamp,
      });
      setRoster((current) =>
        current.map((row) =>
          row.memberId === memberId
            ? { ...row, status: nextStatus, clientTimestamp }
            : row,
        ),
      );
      setPendingMarks((count) => count + 1);
      return;
    }

    if (!accessToken) {
      return;
    }

    try {
      await markAttendance(
        eventId,
        { memberId, status: nextStatus, clientTimestamp },
        accessToken,
        selectedClub?.slug,
      );
      setRoster((current) =>
        current.map((row) =>
          row.memberId === memberId
            ? { ...row, status: nextStatus, clientTimestamp }
            : row,
        ),
      );
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : t("genericError"));
    }
  }

  function statusLabel(value: AttendanceStatus): string {
    if (value === "present") {
      return t("attendancePresent");
    }
    if (value === "absent") {
      return t("attendanceAbsent");
    }
    return t("attendanceExcused");
  }

  return (
    <ScreenContainer>
      <ScreenHeader title={t("attendanceTitle")} />
      {cachedAt ? (
        <OfflineBanner cachedAt={cachedAt} pendingMarks={pendingMarks} />
      ) : null}
      {error ? <ErrorBanner message={error} /> : null}
      {locked ? (
        <Text style={[styles.locked, { textAlign }]}>{t("attendanceLocked")}</Text>
      ) : null}
      <ScrollView contentContainerStyle={styles.list}>
        {roster.map((entry) => {
          const active =
            entry.status ??
            entry.suggestedStatus ??
            ("absent" as AttendanceStatus);

          return (
            <View key={entry.memberId} style={styles.card}>
              <Text style={[styles.name, { textAlign }]}>{entry.memberName}</Text>
              <Text style={[styles.meta, { textAlign }]}>
                RSVP: {entry.rsvpStatus}
              </Text>
              <View style={[styles.statusRow, { flexDirection: rowDirection }]}>
                {STATUSES.map((value) => (
                  <Pressable
                    key={value}
                    accessibilityRole="button"
                    disabled={locked}
                    onPress={() => {
                      void handleMark(entry.memberId, value);
                    }}
                    style={[
                      styles.statusChip,
                      active === value ? styles.statusChipActive : null,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusChipLabel,
                        active === value ? styles.statusChipLabelActive : null,
                      ]}
                    >
                      {statusLabel(value)}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          );
        })}
      </ScrollView>
      <Button
        label={t("eventsTitle")}
        variant="ghost"
        onPress={() => {
          router.back();
        }}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md, paddingBottom: spacing.xl },
  locked: { color: colors.danger, fontWeight: "600" },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    padding: spacing.md,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  name: { fontSize: 16, fontWeight: "600", color: colors.text },
  meta: { fontSize: 12, color: colors.textMuted },
  statusRow: { flexWrap: "wrap", gap: spacing.sm },
  statusChip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.full,
    borderCurve: "continuous",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  statusChipActive: {
    backgroundColor: colors.primarySurface,
    borderColor: colors.primary,
  },
  statusChipLabel: { color: colors.textMuted, fontWeight: "600", fontSize: 12 },
  statusChipLabelActive: { color: colors.primary },
});
