import { useCallback, useEffect, useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Redirect, router } from "expo-router";
import {
  ApiError,
  fetchMembers,
  fetchTeams,
  type Member,
  type MemberStatus,
  type Team,
} from "@/lib/api-client";
import { TeamSwitcher } from "@/components/team-switcher";
import { useAuth } from "@/lib/auth-context";
import { useTeamScope } from "@/lib/team-context";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/ui/error-banner";
import { ScreenContainer } from "@/components/ui/screen-container";
import { ScreenHeader } from "@/components/ui/screen-header";
import { TextField } from "@/components/ui/text-field";
import { useI18n } from "@/i18n/i18n-context";
import { colors, radius, spacing } from "@/theme/tokens";

const STATUS_OPTIONS: Array<MemberStatus | "all"> = [
  "all",
  "active",
  "inactive",
  "pending",
];

export default function MembersScreen() {
  const { status, accessToken, selectedClub } = useAuth();
  const { activeTeamId } = useTeamScope();
  const { t, isRtl } = useI18n();
  const [members, setMembers] = useState<Member[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [search, setSearch] = useState("");
  const [sport, setSport] = useState("");
  const [teamId, setTeamId] = useState<string | undefined>();
  const [memberStatus, setMemberStatus] = useState<MemberStatus | "all">("all");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const textAlign = isRtl ? "right" : "left";
  const rowDirection = isRtl ? "row-reverse" : "row";

  const teamNameById = useMemo(
    () => new Map(teams.map((team) => [team.id, team.name])),
    [teams],
  );

  const loadMembers = useCallback(async () => {
    if (!accessToken) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await fetchMembers(
        accessToken,
        {
          search,
          sport,
          teamId: activeTeamId ?? teamId,
          status: memberStatus === "all" ? undefined : memberStatus,
        },
        selectedClub?.slug,
      );
      setMembers(data);
    } catch (caught) {
      setError(
        caught instanceof ApiError ? caught.message : t("genericError"),
      );
    } finally {
      setLoading(false);
    }
  }, [
    accessToken,
    activeTeamId,
    memberStatus,
    search,
    sport,
    t,
    teamId,
    selectedClub?.slug,
  ]);

  useEffect(() => {
    if (!accessToken) {
      return;
    }

    void fetchTeams(accessToken, selectedClub?.slug)
      .then(setTeams)
      .catch(() => {
        setTeams([]);
      });
  }, [accessToken, selectedClub?.slug]);

  useEffect(() => {
    void loadMembers();
  }, [loadMembers]);

  if (status === "needs-club-picker") {
    return <Redirect href="/club-picker" />;
  }

  if (status === "unauthenticated") {
    return <Redirect href="/login" />;
  }

  function statusLabel(value: MemberStatus | "all"): string {
    switch (value) {
      case "active":
        return t("memberStatusActive");
      case "inactive":
        return t("memberStatusInactive");
      case "pending":
        return t("memberStatusPending");
      default:
        return t("memberStatusAll");
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.flex}
    >
      <ScrollView contentInsetAdjustmentBehavior="automatic">
        <ScreenContainer>
          <ScreenHeader
            title={t("membersTitle")}
            subtitle={t("membersSubtitle")}
          />

          <TeamSwitcher />

          {error ? <ErrorBanner message={error} /> : null}

          <TextField
            label={t("memberSearchPlaceholder")}
            placeholder={t("memberSearchPlaceholder")}
            value={search}
            onChangeText={setSearch}
          />

          <TextField
            label={t("memberSportFilter")}
            placeholder={t("memberSportPlaceholder")}
            value={sport}
            onChangeText={setSport}
          />

          <Text style={[styles.filterLabel, { textAlign }]}>
            {t("memberTeamFilter")}
          </Text>
          <View style={[styles.chipRow, { flexDirection: rowDirection }]}>
            <FilterChip
              label={t("memberStatusAll")}
              selected={!teamId}
              onPress={() => {
                setTeamId(undefined);
              }}
            />
            {teams.map((team) => (
              <FilterChip
                key={team.id}
                label={team.name}
                selected={teamId === team.id}
                onPress={() => {
                  setTeamId(team.id);
                }}
              />
            ))}
          </View>

          <Text style={[styles.filterLabel, { textAlign }]}>
            {t("memberStatusFilter")}
          </Text>
          <View style={[styles.chipRow, { flexDirection: rowDirection }]}>
            {STATUS_OPTIONS.map((value) => (
              <FilterChip
                key={value}
                label={statusLabel(value)}
                selected={memberStatus === value}
                onPress={() => {
                  setMemberStatus(value);
                }}
              />
            ))}
          </View>

          <Button
            label={t("addMember")}
            onPress={() => {
              router.push("/member-form");
            }}
          />

          {loading ? (
            <Text style={[styles.empty, { textAlign }]}>{t("loading")}</Text>
          ) : members.length === 0 ? (
            <Text style={[styles.empty, { textAlign }]}>{t("noMembers")}</Text>
          ) : (
            members.map((member) => (
              <Pressable
                key={member.id}
                accessibilityRole="button"
                onPress={() => {
                  router.push({
                    pathname: "/member-form",
                    params: { memberId: member.id },
                  });
                }}
                style={styles.memberCard}
              >
                <Text style={[styles.memberName, { textAlign }]}>
                  {member.name}
                </Text>
                <Text style={[styles.memberMeta, { textAlign }]}>
                  {member.sport} · {statusLabel(member.status)}
                </Text>
                {member.teamIds.length > 0 ? (
                  <Text style={[styles.memberMeta, { textAlign }]}>
                    {member.teamIds
                      .map((id) => teamNameById.get(id) ?? id)
                      .join(", ")}
                  </Text>
                ) : null}
              </Pressable>
            ))
          )}

          <Button
            label={t("dashboardTitle")}
            variant="ghost"
            onPress={() => {
              router.back();
            }}
          />
        </ScreenContainer>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function FilterChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.chip, selected ? styles.chipSelected : null]}
    >
      <Text style={[styles.chipLabel, selected ? styles.chipLabelSelected : null]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  filterLabel: {
    color: colors.text,
    fontWeight: "600",
  },
  chipRow: {
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.full,
    borderCurve: "continuous",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    backgroundColor: colors.surface,
  },
  chipSelected: {
    backgroundColor: colors.primarySurface,
    borderColor: colors.primary,
  },
  chipLabel: {
    color: colors.textMuted,
    fontWeight: "600",
  },
  chipLabelSelected: {
    color: colors.primary,
  },
  empty: {
    color: colors.textMuted,
  },
  memberCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    padding: spacing.lg,
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
  },
  memberName: {
    color: colors.text,
    fontWeight: "700",
    fontSize: 16,
  },
  memberMeta: {
    color: colors.textMuted,
  },
});
