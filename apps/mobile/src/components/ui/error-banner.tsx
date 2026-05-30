import { StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing } from "@/theme/tokens";

type ErrorBannerProps = {
  message: string;
};

export function ErrorBanner({ message }: ErrorBannerProps) {
  return (
    <View style={styles.root}>
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    backgroundColor: colors.dangerSurface,
    borderRadius: radius.md,
    borderCurve: "continuous",
    padding: spacing.md,
  },
  text: {
    color: colors.danger,
    textAlign: "right",
  },
});
