import { StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing } from "@/theme/tokens";

type UpgradeBannerProps = {
  title: string;
  body: string;
  ctaLabel: string;
};

export function UpgradeBanner({ title, body, ctaLabel }: UpgradeBannerProps) {
  return (
    <View style={styles.root}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.body}>{body}</Text>
      <Text style={styles.cta}>{ctaLabel}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    backgroundColor: colors.primarySurface,
    borderRadius: radius.md,
    borderCurve: "continuous",
    padding: spacing.md,
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  title: {
    color: colors.primary,
    fontWeight: "700",
  },
  body: {
    color: colors.text,
    lineHeight: 22,
  },
  cta: {
    color: colors.primary,
    fontWeight: "600",
  },
});
