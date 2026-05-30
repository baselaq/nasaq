import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
} from "react-native";
import { Redirect, router } from "expo-router";
import { ApiError } from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/ui/error-banner";
import { ScreenContainer } from "@/components/ui/screen-container";
import { ScreenHeader } from "@/components/ui/screen-header";
import { TextField } from "@/components/ui/text-field";
import { useI18n } from "@/i18n/i18n-context";

export default function ClubSetupScreen() {
  const { t } = useI18n();
  const { status, createClub } = useAuth();
  const [clubName, setClubName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (status === "unauthenticated") {
    return <Redirect href="/login" />;
  }

  if (status === "authenticated") {
    return <Redirect href="/dashboard" />;
  }

  async function handleCreateClub() {
    if (clubName.trim().length < 2) {
      setError(t("clubNameRequired"));
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await createClub(clubName.trim());
      router.replace("/dashboard");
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
            title={t("clubSetupTitle")}
            subtitle={t("clubSetupSubtitle")}
          />

          {error ? <ErrorBanner message={error} /> : null}

          <TextField
            autoFocus
            label={t("clubNameLabel")}
            placeholder={t("clubNamePlaceholder")}
            value={clubName}
            onChangeText={setClubName}
          />

          <Button
            label={t("createClub")}
            loading={loading}
            onPress={() => {
              void handleCreateClub();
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
});
