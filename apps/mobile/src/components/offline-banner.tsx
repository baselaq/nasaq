import { StyleSheet, Text, View } from "react-native";
import { useI18n } from "@/i18n/i18n-context";
import { colors, radius, spacing } from "@/theme/tokens";

type OfflineBannerProps = {
  cachedAt: string | null;
  pendingMarks?: number;
};

export function OfflineBanner({ cachedAt, pendingMarks = 0 }: OfflineBannerProps) {
  const { t, isRtl } = useI18n();
  const textAlign = isRtl ? "right" : "left";

  if (!cachedAt) {
    return null;
  }

  const cachedLabel = new Date(cachedAt).toLocaleString();

  return (
    <View style={styles.banner}>
      <Text style={[styles.title, { textAlign }]}>{t("offlineBannerTitle")}</Text>
      <Text style={[styles.body, { textAlign }]}>
        {t("offlineBannerCachedAt")} {cachedLabel}
      </Text>
      {pendingMarks > 0 ? (
        <Text style={[styles.body, { textAlign }]}>
          {t("offlineBannerPendingMarks")} ({pendingMarks})
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: "#fff8e6",
    borderRadius: radius.md,
    borderCurve: "continuous",
    padding: spacing.md,
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: "#f5c542",
  },
  title: {
    color: colors.text,
    fontWeight: "700",
  },
  body: {
    color: colors.textMuted,
    fontSize: 13,
  },
});
