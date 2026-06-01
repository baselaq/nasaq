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
import { router } from "expo-router";
import { ApiError } from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";
import { normalizeJordanPhone } from "@/lib/phone";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/ui/error-banner";
import { ScreenContainer } from "@/components/ui/screen-container";
import { ScreenHeader } from "@/components/ui/screen-header";
import { TextField } from "@/components/ui/text-field";
import { useI18n } from "@/i18n/i18n-context";
import { colors, spacing } from "@/theme/tokens";

const PRIVACY_URL = process.env.EXPO_PUBLIC_PRIVACY_URL ?? "https://nasaq.com/privacy";

export default function LoginScreen() {
  const { t, isRtl } = useI18n();
  const { requestOtp, selectedClub, clearSelectedClub } = useAuth();
  const [phoneDigits, setPhoneDigits] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSendOtp() {
    const phone = normalizeJordanPhone(phoneDigits);
    if (!phone) {
      setError(t("invalidPhone"));
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await requestOtp(phone);
      router.push({ pathname: "/otp", params: { phone } });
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
            title={t("loginTitle")}
            subtitle={t("loginSubtitle")}
          />

          {selectedClub ? (
            <View style={[styles.selectedClub, { alignItems: isRtl ? "flex-end" : "flex-start" }]}>
              <Text style={styles.selectedClubLabel}>{t("selectedClub")}</Text>
              <Text style={styles.selectedClubName}>{selectedClub.name}</Text>
              <Pressable
                onPress={() => {
                  void clearSelectedClub().then(() => router.replace("/club-picker"));
                }}
              >
                <Text style={styles.changeClub}>{t("changeClub")}</Text>
              </Pressable>
            </View>
          ) : null}

          <View style={[styles.brand, { alignItems: isRtl ? "flex-end" : "flex-start" }]}>
            <Text style={styles.appName}>{t("appName")}</Text>
            <Text style={[styles.tagline, { textAlign: isRtl ? "right" : "left" }]}>
              {t("tagline")}
            </Text>
          </View>

          {error ? <ErrorBanner message={error} /> : null}

          <View
            style={[
              styles.phoneRow,
              { flexDirection: isRtl ? "row-reverse" : "row" },
            ]}
          >
            <TextField
              autoFocus
              keyboardType="phone-pad"
              label={t("phoneLabel")}
              placeholder={t("phonePlaceholder")}
              style={styles.phoneInput}
              value={phoneDigits}
              onChangeText={setPhoneDigits}
              textContentType="telephoneNumber"
            />
            <Text style={styles.prefix}>+962</Text>
          </View>

          <Button
            label={t("sendOtp")}
            loading={loading}
            onPress={() => {
              void handleSendOtp();
            }}
          />

          <Pressable
            onPress={() => {
              void Linking.openURL(PRIVACY_URL);
            }}
            style={styles.privacyLink}
          >
            <Text style={styles.privacyText}>{t("privacyPolicyLink")}</Text>
          </Pressable>
        </ScreenContainer>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  brand: {
    gap: spacing.xs,
    alignItems: "flex-end",
  },
  appName: {
    color: colors.primary,
    fontSize: 32,
    fontWeight: "700",
  },
  tagline: {
    color: colors.textMuted,
    textAlign: "right",
  },
  phoneRow: {
    alignItems: "flex-end",
    gap: spacing.sm,
  },
  phoneInput: {
    flex: 1,
  },
  prefix: {
    color: colors.textMuted,
    fontWeight: "600",
    marginBottom: spacing.sm,
  },
  selectedClub: {
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  selectedClubLabel: {
    color: colors.textMuted,
    fontSize: 13,
  },
  selectedClubName: {
    color: colors.text,
    fontWeight: "600",
    fontSize: 16,
  },
  changeClub: {
    color: colors.primary,
    fontSize: 14,
  },
  privacyLink: {
    marginTop: spacing.lg,
    alignItems: "center",
  },
  privacyText: {
    color: colors.primary,
    textDecorationLine: "underline",
  },
});
