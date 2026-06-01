import { useState } from "react";
import {
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Redirect, router } from "expo-router";
import { ApiError, createUpgradeRequest } from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/ui/error-banner";
import { ScreenContainer } from "@/components/ui/screen-container";
import { ScreenHeader } from "@/components/ui/screen-header";
import { useI18n } from "@/i18n/i18n-context";
import { colors, spacing } from "@/theme/tokens";

const PRIVACY_URL = process.env.EXPO_PUBLIC_PRIVACY_URL ?? "https://nasaq.com/privacy";

export default function SettingsScreen() {
  const { t, isRtl } = useI18n();
  const { status, accessToken, selectedClub, signOut } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (status === "loading") {
    return null;
  }

  if (status === "needs-club-picker") {
    return <Redirect href="/club-picker" />;
  }

  if (status === "unauthenticated") {
    return <Redirect href="/login" />;
  }

  async function handleUpgradeRequest() {
    if (!accessToken) {
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      await createUpgradeRequest(accessToken, selectedClub?.slug);
      setSuccess(t("upgradeRequestSubmitted"));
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
          <ScreenHeader title={t("settingsTitle")} subtitle={selectedClub?.name} />

          {error ? <ErrorBanner message={error} /> : null}
          {success ? <Text style={styles.success}>{success}</Text> : null}

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { textAlign: isRtl ? "right" : "left" }]}>
              {t("upgradeTitle")}
            </Text>
            <Text style={[styles.body, { textAlign: isRtl ? "right" : "left" }]}>
              {t("upgradePricing")}
            </Text>
            <Text style={[styles.body, { textAlign: isRtl ? "right" : "left" }]}>
              {t("upgradePaymentInstructions")}
            </Text>
            <Button
              label={t("upgradePaidCta")}
              loading={loading}
              onPress={() => {
                void handleUpgradeRequest();
              }}
            />
          </View>

          <Pressable
            onPress={() => {
              void Linking.openURL(PRIVACY_URL);
            }}
          >
            <Text style={styles.link}>{t("privacyPolicyLink")}</Text>
          </Pressable>

          <Button
            label={t("signOut")}
            variant="ghost"
            onPress={() => {
              void signOut().then(() => router.replace("/login"));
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
  section: {
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.text,
  },
  body: {
    color: colors.textMuted,
    lineHeight: 22,
  },
  success: {
    color: colors.primary,
    marginBottom: spacing.sm,
  },
  link: {
    color: colors.primary,
    marginBottom: spacing.lg,
    textDecorationLine: "underline",
  },
});
