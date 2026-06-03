import { useCallback, useEffect, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from "react-native";
import { Redirect, router } from "expo-router";
import {
  dismissChecklistItem,
  fetchDashboard,
  type ActivityFeedItem,
  type DashboardChecklistItem,
  type DashboardResponse,
} from "@/lib/api-client";
import { TeamSwitcher } from "@/components/team-switcher";
import { useAuth } from "@/lib/auth-context";
import { useTeamScope } from "@/lib/team-context";
import {
  canManageCoaches,
  canManageMembers,
  canManageTeams,
} from "@/lib/role-access";
import { Button } from "@/components/ui/button";
import { ScreenContainer } from "@/components/ui/screen-container";
import { ScreenHeader } from "@/components/ui/screen-header";
import {
  formatActivityFeedLine,
  quickActionLabelKeys,
} from "@/i18n/activity-feed-labels";
import { checklistLabelKeys } from "@/i18n/checklist-labels";
import { useI18n } from "@/i18n/i18n-context";
import { colors, radius, spacing } from "@/theme/tokens";

export default function DashboardScreen() {
  const { status, me, selectedClub, accessToken, signOut } = useAuth();
  const { activeTeamId } = useTeamScope();
  const { t, isRtl, toggleLocale } = useI18n();
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const rowDirection = isRtl ? "row-reverse" : "row";
  const textAlign = isRtl ? "right" : "left";

  const loadDashboard = useCallback(async () => {
    if (!accessToken) {
      return;
    }

    setLoading(true);
    try {
      const data = await fetchDashboard(
        accessToken,
        selectedClub?.slug,
        activeTeamId,
      );
      setDashboard(data);
    } catch {
      setDashboard({
        stats: {
          membersCount: 0,
          upcomingEventsCount: 0,
          outstandingFeesCount: 0,
        },
        checklist: [],
      });
    } finally {
      setLoading(false);
    }
  }, [accessToken, activeTeamId, selectedClub?.slug]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  if (status === "needs-club-picker") {
    return <Redirect href="/club-picker" />;
  }

  if (status === "unauthenticated") {
    return <Redirect href="/login" />;
  }

  async function handleDismiss(itemId: string) {
    if (!accessToken) {
      return;
    }

    try {
      const data = await dismissChecklistItem(
        itemId,
        accessToken,
        selectedClub?.slug,
      );
      setDashboard(data);
    } catch {
      // keep current checklist on failure
    }
  }

  const visibleChecklist =
    dashboard?.checklist.filter((item) => !item.dismissed) ?? [];

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic">
      <ScreenContainer>
        <ScreenHeader
          title={t("dashboardTitle")}
          subtitle={`${t("dashboardWelcome")} ${selectedClub?.name ?? ""}`}
        />

        <TeamSwitcher />

        <Pressable
          accessibilityRole="button"
          onPress={() => {
            void toggleLocale();
          }}
          style={[styles.languageToggle, { alignSelf: isRtl ? "flex-start" : "flex-end" }]}
        >
          <Text style={styles.languageToggleLabel}>{t("languageToggle")}</Text>
        </Pressable>

        <View style={[styles.statsRow, { flexDirection: rowDirection }]}>
          <StatCard
            label={t("statMembers")}
            value={dashboard?.stats.membersCount ?? 0}
            textAlign={textAlign}
          />
          <StatCard
            label={t("statEvents")}
            value={dashboard?.stats.upcomingEventsCount ?? 0}
            textAlign={textAlign}
          />
          <StatCard
            label={t("statFees")}
            value={dashboard?.stats.outstandingFeesCount ?? 0}
            textAlign={textAlign}
          />
        </View>

        <View style={styles.card}>
          <InfoRow
            label={t("dashboardRole")}
            value={me?.role ?? "-"}
            rowDirection={rowDirection}
          />
          <InfoRow
            label={t("dashboardPlan")}
            value={selectedClub?.plan ?? "free"}
            rowDirection={rowDirection}
          />
        </View>

        {dashboard?.quickActions && dashboard.quickActions.length > 0 ? (
          <View style={styles.card}>
            <Text style={[styles.cardTitle, { textAlign }]}>
              {t("quickActionsTitle")}
            </Text>
            {dashboard.quickActions.map((action) => (
              <Button
                key={action.id}
                label={
                  quickActionLabelKeys[action.id]
                    ? t(quickActionLabelKeys[action.id])
                    : action.label
                }
                variant="ghost"
                onPress={() => {
                  router.push(action.route as never);
                }}
              />
            ))}
          </View>
        ) : null}

        {dashboard?.activityFeed && dashboard.activityFeed.length > 0 ? (
          <View style={styles.card}>
            <Text style={[styles.cardTitle, { textAlign }]}>
              {t("activityFeedTitle")}
            </Text>
            {dashboard.activityFeed.slice(0, 5).map((item: ActivityFeedItem) => (
              <View key={item.id} style={styles.feedRow}>
                <Text style={[styles.feedSummary, { textAlign }]}>
                  {formatActivityFeedLine(item, t)}
                </Text>
                <Text style={[styles.feedMeta, { textAlign }]}>
                  {new Date(item.createdAt).toLocaleString()}
                </Text>
              </View>
            ))}
          </View>
        ) : null}

        <View style={styles.card}>
          <Text style={[styles.cardTitle, { textAlign }]}>{t("getStartedTitle")}</Text>
          {loading ? (
            <Text style={[styles.cardBody, { textAlign }]}>{t("loading")}</Text>
          ) : (
            visibleChecklist.map((item) => (
                <ChecklistRow
                  key={item.id}
                  item={item}
                  label={t(checklistLabelKeys[item.id] ?? "getStartedTitle")}
                  isRtl={isRtl}
                  onDismiss={() => {
                    void handleDismiss(item.id);
                  }}
                  dismissLabel={t("checklistDismiss")}
                  completedLabel={t("checklistCompleted")}
                />
              ))
          )}
        </View>

        <Button
          label={t("settingsTitle")}
          variant="ghost"
          onPress={() => {
            router.push("/settings");
          }}
        />

        {canManageTeams(me) ? (
          <Button
            label={t("manageTeams")}
            onPress={() => {
              router.push("/teams");
            }}
          />
        ) : null}

        {canManageCoaches(me) ? (
          <Button
            label={t("coachesTitle")}
            variant="ghost"
            onPress={() => {
              router.push("/coaches");
            }}
          />
        ) : null}

        <Button
          label={t("signOut")}
          variant="ghost"
          onPress={() => {
            void signOut();
          }}
        />
      </ScreenContainer>
    </ScrollView>
  );
}

function StatCard({
  label,
  value,
  textAlign,
}: {
  label: string;
  value: number;
  textAlign: "left" | "right";
}) {
  return (
    <View style={styles.statCard}>
      <Text style={[styles.statValue, { textAlign }]}>{value}</Text>
      <Text style={[styles.statLabel, { textAlign }]}>{label}</Text>
    </View>
  );
}

function ChecklistRow({
  item,
  label,
  isRtl,
  onDismiss,
  dismissLabel,
  completedLabel,
}: {
  item: DashboardChecklistItem;
  label: string;
  isRtl: boolean;
  onDismiss: () => void;
  dismissLabel: string;
  completedLabel: string;
}) {
  const textAlign = isRtl ? "right" : "left";

  return (
    <View
      style={[
        styles.checklistRow,
        { flexDirection: isRtl ? "row-reverse" : "row" },
      ]}
    >
      <View style={styles.checklistText}>
        <Text
          style={[
            styles.checklistLabel,
            { textAlign },
            item.completed && styles.checklistDone,
          ]}
        >
          {label}
        </Text>
        {item.completed ? (
          <Text style={[styles.checklistMeta, { textAlign }]}>{completedLabel}</Text>
        ) : null}
      </View>
      {!item.completed && !item.dismissed ? (
        <Pressable accessibilityRole="button" onPress={onDismiss}>
          <Text style={styles.checklistDismiss}>{dismissLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function InfoRow({
  label,
  value,
  rowDirection,
}: {
  label: string;
  value: string;
  rowDirection: ViewStyle["flexDirection"];
}) {
  return (
    <View style={[styles.row, { flexDirection: rowDirection }]}>
      <Text style={styles.rowValue}>{value}</Text>
      <Text style={styles.rowLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  languageToggle: {
    paddingVertical: spacing.xs,
  },
  languageToggleLabel: {
    color: colors.primary,
    fontWeight: "600",
  },
  statsRow: {
    gap: spacing.sm,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    padding: spacing.md,
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statValue: {
    color: colors.text,
    fontSize: 24,
    fontWeight: "700",
  },
  statLabel: {
    color: colors.textMuted,
    fontSize: 12,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    padding: spacing.lg,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTitle: {
    color: colors.text,
    fontWeight: "700",
  },
  cardBody: {
    color: colors.textMuted,
    lineHeight: 24,
  },
  feedRow: {
    gap: 2,
    paddingVertical: spacing.xs,
  },
  feedSummary: {
    color: colors.text,
    lineHeight: 22,
  },
  feedMeta: {
    color: colors.textMuted,
    fontSize: 12,
  },
  checklistRow: {
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  checklistText: {
    flex: 1,
    gap: 2,
  },
  checklistLabel: {
    color: colors.text,
    lineHeight: 22,
  },
  checklistDone: {
    color: colors.textMuted,
    textDecorationLine: "line-through",
  },
  checklistMeta: {
    color: colors.primary,
    fontSize: 12,
  },
  checklistDismiss: {
    color: colors.textMuted,
    fontWeight: "600",
  },
  row: {
    justifyContent: "space-between",
    alignItems: "center",
  },
  rowLabel: {
    color: colors.textMuted,
  },
  rowValue: {
    color: colors.text,
    fontWeight: "600",
  },
});
