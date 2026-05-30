import { useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
} from "react-native";
import { Redirect, router, useLocalSearchParams } from "expo-router";
import { ApiError } from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";
import { formatPhoneForDisplay, isValidOtpCode } from "@/lib/phone";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/ui/error-banner";
import { ScreenContainer } from "@/components/ui/screen-container";
import { ScreenHeader } from "@/components/ui/screen-header";
import { TextField } from "@/components/ui/text-field";
import { useI18n } from "@/i18n/i18n-context";

export default function OtpScreen() {
  const { t } = useI18n();
  const params = useLocalSearchParams<{ phone?: string }>();
  const phone = typeof params.phone === "string" ? params.phone : null;
  const { confirmOtp, requestOtp, pendingPhone } = useAuth();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const activePhone = phone ?? pendingPhone;
  const subtitle = useMemo(() => {
    if (!activePhone) {
      return t("otpSubtitle");
    }

    return `${t("otpSubtitle")} ${formatPhoneForDisplay(activePhone)}`;
  }, [activePhone, t]);

  if (!activePhone) {
    return <Redirect href="/login" />;
  }

  async function handleVerify() {
    if (!activePhone) {
      return;
    }

    if (!isValidOtpCode(code)) {
      setError(t("invalidOtp"));
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await confirmOtp(activePhone, code);
      router.replace("/");
    } catch (caught) {
      setError(
        caught instanceof ApiError ? caught.message : t("genericError"),
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    if (!activePhone) {
      return;
    }

    setResending(true);
    setError(null);

    try {
      await requestOtp(activePhone);
    } catch (caught) {
      setError(
        caught instanceof ApiError ? caught.message : t("genericError"),
      );
    } finally {
      setResending(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.flex}
    >
      <ScrollView contentInsetAdjustmentBehavior="automatic">
        <ScreenContainer>
          <ScreenHeader title={t("otpTitle")} subtitle={subtitle} />

          {error ? <ErrorBanner message={error} /> : null}

          <TextField
            autoFocus
            keyboardType="number-pad"
            label="OTP"
            maxLength={6}
            value={code}
            onChangeText={setCode}
            textContentType="oneTimeCode"
          />

          <Button
            label={t("verifyOtp")}
            loading={loading}
            onPress={() => {
              void handleVerify();
            }}
          />

          <Button
            label={t("resendOtp")}
            loading={resending}
            variant="ghost"
            onPress={() => {
              void handleResend();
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
