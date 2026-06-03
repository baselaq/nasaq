import { useCallback, useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text } from "react-native";
import { Redirect, useLocalSearchParams } from "expo-router";
import {
  ApiError,
  fetchMemberAttendanceHistory,
  type MemberAttendanceHistoryEntry,
} from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";
import { canViewMemberAttendanceHistory } from "@/lib/role-access";
import { ErrorBanner } from "@/components/ui/error-banner";
import { ScreenContainer } from "@/components/ui/screen-container";
import { ScreenHeader } from "@/components/ui/screen-header";
import { useI18n } from "@/i18n/i18n-context";
import { colors, spacing } from "@/theme/tokens";

export default function MemberAttendanceHistoryScreen() {
  const { memberId, memberName } = useLocalSearchParams<{
    memberId: string;
    memberName?: string;
  }>();
  const { status, accessToken, selectedClub, me } = useAuth();
  const { t, isRtl } = useI18n();
  const [history, setHistory] = useState<MemberAttendanceHistoryEntry[]>([]);
  const [error, setError] = useState<string | null>(null);

  const textAlign = isRtl ? "right" : "left";

  const load = useCallback(async () => {
    if (!accessToken || !memberId) {
      return;
    }

    setError(null);
    try {
      const result = await fetchMemberAttendanceHistory(
        memberId,
        accessToken,
        selectedClub?.slug,
      );
      setHistory(result.history);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : t("genericError"));
    }
  }, [accessToken, memberId, selectedClub?.slug, t]);

  useEffect(() => {
    void load();
  }, [load]);

  if (status === "unauthenticated") {
    return <Redirect href="/login" />;
  }

  if (!canViewMemberAttendanceHistory(me)) {
    return <Redirect href="/(tabs)/dashboard" />;
  }

  if (!memberId) {
    return <Redirect href="/(tabs)/members" />;
  }

  return (
    <ScreenContainer>
      <ScreenHeader
        title={
          memberName
            ? t("memberAttendanceHistoryTitle").replace("{name}", memberName)
            : t("memberAttendanceHistoryTitleGeneric")
        }
      />
      {error ? <ErrorBanner message={error} /> : null}
      <ScrollView contentContainerStyle={styles.list}>
        {history.map((entry) => (
          <Text key={`${entry.eventId}-${entry.clientTimestamp}`} style={[styles.row, { textAlign }]}>
            {entry.eventTitle} · {new Date(entry.startAt).toLocaleDateString()} ·{" "}
            {entry.status}
          </Text>
        ))}
        {history.length === 0 ? (
          <Text style={[styles.empty, { textAlign }]}>{t("memberAttendanceHistoryEmpty")}</Text>
        ) : null}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm, paddingBottom: spacing.xl },
  row: { color: colors.text, fontSize: 15 },
  empty: { color: colors.textMuted },
});
