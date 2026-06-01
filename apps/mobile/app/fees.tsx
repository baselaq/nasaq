import { useCallback, useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Redirect } from "expo-router";
import { fetchFeeTypes, type FeeType } from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";
import { ScreenContainer } from "@/components/ui/screen-container";
import { ScreenHeader } from "@/components/ui/screen-header";
import { useI18n } from "@/i18n/i18n-context";
import { colors, spacing } from "@/theme/tokens";

export default function FeesScreen() {
  const { status, accessToken, selectedClub } = useAuth();
  const { t, isRtl } = useI18n();
  const [feeTypes, setFeeTypes] = useState<FeeType[]>([]);

  const loadFeeTypes = useCallback(async () => {
    if (!accessToken) {
      return;
    }

    try {
      const rows = await fetchFeeTypes(accessToken, selectedClub?.slug);
      setFeeTypes(rows);
    } catch {
      setFeeTypes([]);
    }
  }, [accessToken, selectedClub?.slug]);

  useEffect(() => {
    void loadFeeTypes();
  }, [loadFeeTypes]);

  if (status === "unauthenticated") {
    return <Redirect href="/login" />;
  }

  const textAlign = isRtl ? "right" : "left";

  return (
    <ScreenContainer>
      <ScreenHeader title={t("feesTitle")} />
      <ScrollView contentContainerStyle={styles.list}>
        {feeTypes.map((feeType) => (
          <View key={feeType.id} style={styles.card}>
            <Text style={[styles.title, { textAlign }]}>{feeType.name}</Text>
            <Text style={[styles.meta, { textAlign }]}>
              {feeType.defaultAmountJod} JOD
            </Text>
          </View>
        ))}
        {feeTypes.length === 0 ? (
          <Text style={[styles.meta, { textAlign }]}>{t("feesEmpty")}</Text>
        ) : null}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md, paddingBottom: spacing.xl },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    gap: spacing.xs,
  },
  title: { fontSize: 16, fontWeight: "600", color: colors.text },
  meta: { fontSize: 13, color: colors.muted },
});
