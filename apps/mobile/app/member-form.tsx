import { useCallback, useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Redirect, router, useLocalSearchParams } from "expo-router";
import {
  ApiError,
  createMember,
  fetchMember,
  fetchTeams,
  updateMember,
  type MemberStatus,
  type Team,
} from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/ui/error-banner";
import { ScreenContainer } from "@/components/ui/screen-container";
import { ScreenHeader } from "@/components/ui/screen-header";
import { TextField } from "@/components/ui/text-field";
import { UpgradeBanner } from "@/components/ui/upgrade-banner";
import { useI18n } from "@/i18n/i18n-context";
import { colors, radius, spacing } from "@/theme/tokens";

const STATUS_OPTIONS: MemberStatus[] = ["active", "inactive", "pending"];

export default function MemberFormScreen() {
  const { memberId } = useLocalSearchParams<{ memberId?: string }>();
  const isEditing = Boolean(memberId);
  const { status, accessToken, selectedClub } = useAuth();
  const { t, isRtl } = useI18n();

  const [teams, setTeams] = useState<Team[]>([]);
  const [name, setName] = useState("");
  const [dob, setDob] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [guardianPhone, setGuardianPhone] = useState("");
  const [sport, setSport] = useState("");
  const [memberStatus, setMemberStatus] = useState<MemberStatus>("active");
  const [selectedTeamIds, setSelectedTeamIds] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [loading, setLoading] = useState(false);

  const textAlign = isRtl ? "right" : "left";
  const rowDirection = isRtl ? "row-reverse" : "row";

  const loadMember = useCallback(async () => {
    if (!accessToken || !memberId) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const member = await fetchMember(memberId, accessToken, selectedClub?.slug);
      setName(member.name);
      setDob(member.dob);
      setContactPhone(member.contactPhone);
      setGuardianPhone(member.guardianPhone ?? "");
      setSport(member.sport);
      setMemberStatus(member.status);
      setSelectedTeamIds(member.teamIds);
    } catch (caught) {
      setError(
        caught instanceof ApiError ? caught.message : t("genericError"),
      );
    } finally {
      setLoading(false);
    }
  }, [accessToken, memberId, selectedClub?.slug, t]);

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
    if (isEditing) {
      void loadMember();
    }
  }, [isEditing, loadMember]);

  if (status === "unauthenticated") {
    return <Redirect href="/login" />;
  }

  if (status === "needs-club-picker") {
    return <Redirect href="/club-picker" />;
  }

  if (status === "unauthenticated") {
    return <Redirect href="/login" />;
  }

  function toggleTeam(teamId: string) {
    setSelectedTeamIds((current) =>
      current.includes(teamId)
        ? current.filter((id) => id !== teamId)
        : [...current, teamId],
    );
  }

  function statusLabel(value: MemberStatus): string {
    switch (value) {
      case "active":
        return t("memberStatusActive");
      case "inactive":
        return t("memberStatusInactive");
      case "pending":
        return t("memberStatusPending");
    }
  }

  function validateForm(): string | null {
    if (name.trim().length < 2) {
      return t("memberNameRequired");
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dob.trim())) {
      return t("memberDobRequired");
    }
    if (contactPhone.trim().length < 8) {
      return t("memberPhoneRequired");
    }
    if (sport.trim().length < 2) {
      return t("memberSportRequired");
    }
    return null;
  }

  async function handleSave() {
    if (!accessToken) {
      return;
    }

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    setError(null);
    setShowUpgrade(false);

    const payload = {
      name: name.trim(),
      dob: dob.trim(),
      contactPhone: contactPhone.trim(),
      guardianPhone: guardianPhone.trim() || null,
      sport: sport.trim(),
      status: memberStatus,
      teamIds: selectedTeamIds,
    };

    try {
      if (isEditing && memberId) {
        await updateMember(memberId, payload, accessToken, selectedClub?.slug);
      } else {
        await createMember(payload, accessToken, selectedClub?.slug);
      }

      router.replace("/(tabs)/members");
    } catch (caught) {
      if (
        caught instanceof ApiError &&
        caught.code === "tier_limit_reached" &&
        caught.metadata?.upgradeCta
      ) {
        setShowUpgrade(true);
        setError(null);
      } else if (
        caught instanceof ApiError &&
        caught.code === "guardian_required"
      ) {
        setError(t("memberGuardianRequired"));
      } else {
        setError(
          caught instanceof ApiError ? caught.message : t("genericError"),
        );
      }
    } finally {
      setLoading(false);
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
            title={isEditing ? t("editMember") : t("addMember")}
            subtitle={t("membersSubtitle")}
          />

          {showUpgrade ? (
            <UpgradeBanner
              title={t("tierLimitTitle")}
              body={t("tierLimitMembersBody")}
              ctaLabel={t("upgradeCta")}
            />
          ) : null}

          {error ? <ErrorBanner message={error} /> : null}

          <TextField
            label={t("memberNameLabel")}
            placeholder={t("memberNamePlaceholder")}
            value={name}
            onChangeText={setName}
          />

          <TextField
            label={t("memberDobLabel")}
            placeholder={t("memberDobPlaceholder")}
            value={dob}
            onChangeText={setDob}
            autoCapitalize="none"
          />

          <TextField
            label={t("memberContactPhoneLabel")}
            placeholder={t("memberContactPhonePlaceholder")}
            value={contactPhone}
            onChangeText={setContactPhone}
            keyboardType="phone-pad"
          />

          <TextField
            label={t("memberGuardianPhoneLabel")}
            placeholder={t("memberGuardianPhonePlaceholder")}
            value={guardianPhone}
            onChangeText={setGuardianPhone}
            keyboardType="phone-pad"
          />

          <TextField
            label={t("memberSportLabel")}
            placeholder={t("memberSportInputPlaceholder")}
            value={sport}
            onChangeText={setSport}
          />

          <Text style={[styles.filterLabel, { textAlign }]}>
            {t("memberStatusLabel")}
          </Text>
          <View style={[styles.chipRow, { flexDirection: rowDirection }]}>
            {STATUS_OPTIONS.map((value) => (
              <Pressable
                key={value}
                accessibilityRole="button"
                onPress={() => {
                  setMemberStatus(value);
                }}
                style={[
                  styles.chip,
                  memberStatus === value ? styles.chipSelected : null,
                ]}
              >
                <Text
                  style={[
                    styles.chipLabel,
                    memberStatus === value ? styles.chipLabelSelected : null,
                  ]}
                >
                  {statusLabel(value)}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={[styles.filterLabel, { textAlign }]}>
            {t("memberTeamsLabel")}
          </Text>
          {teams.length === 0 ? (
            <Text style={[styles.helper, { textAlign }]}>{t("noTeams")}</Text>
          ) : (
            <View style={[styles.chipRow, { flexDirection: rowDirection }]}>
              {teams.map((team) => (
                <Pressable
                  key={team.id}
                  accessibilityRole="button"
                  onPress={() => {
                    toggleTeam(team.id);
                  }}
                  style={[
                    styles.chip,
                    selectedTeamIds.includes(team.id)
                      ? styles.chipSelected
                      : null,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipLabel,
                      selectedTeamIds.includes(team.id)
                        ? styles.chipLabelSelected
                        : null,
                    ]}
                  >
                    {team.name}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}

          <Button
            label={t("saveMember")}
            loading={loading}
            onPress={() => {
              void handleSave();
            }}
          />

          <Button
            label={t("membersTitle")}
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
  helper: {
    color: colors.textMuted,
  },
});
