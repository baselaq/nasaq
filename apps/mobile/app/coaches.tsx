import { useCallback, useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Redirect } from "expo-router";
import {
  ApiError,
  fetchCoaches,
  fetchTeams,
  inviteCoach,
  type CoachRecord,
  type Team,
} from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/ui/error-banner";
import { ScreenContainer } from "@/components/ui/screen-container";
import { ScreenHeader } from "@/components/ui/screen-header";
import { TextField } from "@/components/ui/text-field";
import { normalizeJordanPhone } from "@/lib/phone";
import { useI18n } from "@/i18n/i18n-context";
import { colors, radius, spacing } from "@/theme/tokens";

export default function CoachesScreen() {
  const { status, accessToken, selectedClub, me } = useAuth();
  const { t, isRtl } = useI18n();
  const [coaches, setCoaches] = useState<CoachRecord[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [phoneDigits, setPhoneDigits] = useState("");
  const [selectedTeamIds, setSelectedTeamIds] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const textAlign = isRtl ? "right" : "left";

  const load = useCallback(async () => {
    if (!accessToken) {
      return;
    }

    const [coachRows, teamRows] = await Promise.all([
      fetchCoaches(accessToken, selectedClub?.slug),
      fetchTeams(accessToken, selectedClub?.slug),
    ]);
    setCoaches(coachRows);
    setTeams(teamRows);
  }, [accessToken, selectedClub?.slug]);

  useEffect(() => {
    void load();
  }, [load]);

  if (status === "unauthenticated") {
    return <Redirect href="/login" />;
  }

  if (me?.role !== "admin") {
    return <Redirect href="/(tabs)/dashboard" />;
  }

  function toggleTeam(teamId: string) {
    setSelectedTeamIds((current) =>
      current.includes(teamId)
        ? current.filter((id) => id !== teamId)
        : [...current, teamId],
    );
  }

  async function handleInvite() {
    const phone = normalizeJordanPhone(phoneDigits);
    if (!phone) {
      setError(t("invalidPhone"));
      return;
    }

    if (selectedTeamIds.length === 0) {
      setError(t("coachTeamsLabel"));
      return;
    }

    if (!accessToken) {
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      await inviteCoach(phone, selectedTeamIds, accessToken, selectedClub?.slug);
      setPhoneDigits("");
      setSelectedTeamIds([]);
      setSuccess(t("coachInvited"));
      await load();
    } catch (caught) {
      setError(
        caught instanceof ApiError ? caught.message : t("genericError"),
      );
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
            title={t("coachesTitle")}
            subtitle={t("coachesSubtitle")}
          />

          {error ? <ErrorBanner message={error} /> : null}
          {success ? (
            <Text style={[styles.success, { textAlign }]}>{success}</Text>
          ) : null}

          <TextField
            label={t("coachPhoneLabel")}
            keyboardType="phone-pad"
            value={phoneDigits}
            onChangeText={setPhoneDigits}
          />

          <Text style={[styles.label, { textAlign }]}>{t("coachTeamsLabel")}</Text>
          <View style={styles.teamList}>
            {teams.map((team) => {
              const selected = selectedTeamIds.includes(team.id);
              return (
                <Button
                  key={team.id}
                  label={team.name}
                  variant={selected ? "primary" : "ghost"}
                  onPress={() => toggleTeam(team.id)}
                />
              );
            })}
          </View>

          <Button
            label={t("inviteCoach")}
            loading={loading}
            onPress={() => {
              void handleInvite();
            }}
          />

          <View style={styles.list}>
            {coaches.map((coach) => (
              <View key={coach.userId || coach.phone} style={styles.card}>
                <Text style={[styles.cardTitle, { textAlign }]}>{coach.phone}</Text>
                <Text style={[styles.cardMeta, { textAlign }]}>
                  {coach.teamIds.length} teams
                </Text>
              </View>
            ))}
            {coaches.length === 0 ? (
              <Text style={[styles.cardMeta, { textAlign }]}>
                {t("coachesEmpty")}
              </Text>
            ) : null}
          </View>
        </ScreenContainer>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  label: {
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: "600",
  },
  teamList: { gap: spacing.sm },
  list: { gap: spacing.md, marginTop: spacing.lg },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.xs,
  },
  cardTitle: { fontSize: 16, fontWeight: "600", color: colors.text },
  cardMeta: { fontSize: 13, color: colors.textMuted },
  success: { color: colors.primary, fontSize: 14 },
});
