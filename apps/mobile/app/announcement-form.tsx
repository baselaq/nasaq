import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Redirect, router } from "expo-router";
import {
  ApiError,
  createAnnouncement,
  fetchTeams,
  type AnnouncementAudienceType,
  type Team,
} from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";
import { useTeamScope } from "@/lib/team-context";
import { canManageMembers } from "@/lib/role-access";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/ui/error-banner";
import { ScreenContainer } from "@/components/ui/screen-container";
import { ScreenHeader } from "@/components/ui/screen-header";
import { TextField } from "@/components/ui/text-field";
import { useI18n } from "@/i18n/i18n-context";
import { colors, spacing } from "@/theme/tokens";

export default function AnnouncementFormScreen() {
  const { status, accessToken, selectedClub, me } = useAuth();
  const { activeTeamId } = useTeamScope();
  const { t, isRtl } = useI18n();
  const [teams, setTeams] = useState<Team[]>([]);
  const [body, setBody] = useState("");
  const [audienceType, setAudienceType] = useState<AnnouncementAudienceType>(
    canManageMembers(me) ? "club" : "team",
  );
  const [teamId, setTeamId] = useState<string | null>(activeTeamId);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const textAlign = isRtl ? "right" : "left";

  if (status === "unauthenticated") {
    return <Redirect href="/login" />;
  }

  if (accessToken && teams.length === 0) {
    void fetchTeams(accessToken, selectedClub?.slug).then(setTeams);
  }

  async function handlePublish() {
    if (!accessToken || !body.trim()) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await createAnnouncement(
        {
          body: body.trim(),
          audienceType,
          teamId: audienceType === "team" ? (teamId ?? undefined) : undefined,
        },
        accessToken,
        selectedClub?.slug,
      );
      router.replace("/(tabs)/announcements");
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : t("genericError"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic">
      <ScreenContainer>
        <ScreenHeader title={t("announcementComposeTitle")} />
        {error ? <ErrorBanner message={error} /> : null}
        <TextField
          label={t("announcementBodyLabel")}
          value={body}
          onChangeText={setBody}
          multiline
        />
        <Text style={[styles.label, { textAlign }]}>{t("announcementBodyLabel")}</Text>
        {canManageMembers(me) ? (
          <Button
            label={t("announcementAudienceClub")}
            variant={audienceType === "club" ? "primary" : "ghost"}
            onPress={() => {
              setAudienceType("club");
            }}
          />
        ) : null}
        <Button
          label={t("announcementAudienceTeam")}
          variant={audienceType === "team" ? "primary" : "ghost"}
          onPress={() => {
            setAudienceType("team");
          }}
        />
        {audienceType === "team"
          ? teams.map((team) => (
              <Button
                key={team.id}
                label={team.name}
                variant={teamId === team.id ? "primary" : "ghost"}
                onPress={() => {
                  setTeamId(team.id);
                }}
              />
            ))
          : null}
        <Button
          label={loading ? t("loading") : t("announcementPublish")}
          onPress={() => {
            void handlePublish();
          }}
        />
      </ScreenContainer>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  label: { fontWeight: "600", color: colors.text, marginBottom: spacing.sm },
});
