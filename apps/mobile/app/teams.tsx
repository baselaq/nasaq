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
import { Redirect, router } from "expo-router";
import {
  ApiError,
  createTeam,
  deleteTeam,
  fetchTeams,
  updateTeam,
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

export default function TeamsScreen() {
  const { status, accessToken, selectedClub } = useAuth();
  const { t, isRtl } = useI18n();
  const [teams, setTeams] = useState<Team[]>([]);
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [loading, setLoading] = useState(false);

  const textAlign = isRtl ? "right" : "left";
  const rowDirection = isRtl ? "row-reverse" : "row";

  const loadTeams = useCallback(async () => {
    if (!accessToken) {
      return;
    }

    try {
      const data = await fetchTeams(accessToken, selectedClub?.slug);
      setTeams(data);
    } catch (caught) {
      setError(
        caught instanceof ApiError ? caught.message : t("genericError"),
      );
    }
  }, [accessToken, selectedClub?.slug, t]);

  useEffect(() => {
    void loadTeams();
  }, [loadTeams]);

  if (status === "unauthenticated") {
    return <Redirect href="/login" />;
  }

  if (status === "needs-club-picker") {
    return <Redirect href="/club-picker" />;
  }

  async function handleSave() {
    if (!accessToken || name.trim().length < 2) {
      setError(t("teamNameRequired"));
      return;
    }

    setLoading(true);
    setError(null);
    setShowUpgrade(false);

    try {
      if (editingId) {
        await updateTeam(editingId, name.trim(), accessToken, selectedClub?.slug);
      } else {
        await createTeam(name.trim(), accessToken, selectedClub?.slug);
      }

      setName("");
      setEditingId(null);
      await loadTeams();
    } catch (caught) {
      if (
        caught instanceof ApiError &&
        caught.code === "tier_limit_reached" &&
        caught.metadata?.upgradeCta
      ) {
        setShowUpgrade(true);
        setError(null);
      } else {
        setError(
          caught instanceof ApiError ? caught.message : t("genericError"),
        );
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(teamId: string) {
    if (!accessToken) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await deleteTeam(teamId, accessToken, selectedClub?.slug);
      if (editingId === teamId) {
        setEditingId(null);
        setName("");
      }
      await loadTeams();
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
          <ScreenHeader title={t("teamsTitle")} subtitle={t("teamsSubtitle")} />

          {showUpgrade ? (
            <UpgradeBanner
              title={t("tierLimitTitle")}
              body={t("tierLimitBody")}
              ctaLabel={t("upgradeCta")}
            />
          ) : null}

          {error ? <ErrorBanner message={error} /> : null}

          <TextField
            label={t("teamNameLabel")}
            placeholder={t("teamNamePlaceholder")}
            value={name}
            onChangeText={setName}
          />

          <Button
            label={editingId ? t("saveTeam") : t("addTeam")}
            loading={loading}
            onPress={() => {
              void handleSave();
            }}
          />

          {teams.length === 0 ? (
            <Text style={[styles.empty, { textAlign }]}>{t("noTeams")}</Text>
          ) : (
            teams.map((team) => (
              <View key={team.id} style={styles.teamCard}>
                <Text style={[styles.teamName, { textAlign }]}>{team.name}</Text>
                <View style={[styles.teamActions, { flexDirection: rowDirection }]}>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => {
                      setEditingId(team.id);
                      setName(team.name);
                    }}
                  >
                    <Text style={styles.action}>{t("editTeam")}</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => {
                      void handleDelete(team.id);
                    }}
                  >
                    <Text style={[styles.action, styles.deleteAction]}>
                      {t("deleteTeam")}
                    </Text>
                  </Pressable>
                </View>
              </View>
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

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  empty: {
    color: colors.textMuted,
  },
  teamCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    padding: spacing.lg,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  teamName: {
    color: colors.text,
    fontWeight: "600",
    fontSize: 16,
  },
  teamActions: {
    gap: spacing.md,
  },
  action: {
    color: colors.primary,
    fontWeight: "600",
  },
  deleteAction: {
    color: colors.danger,
  },
});
