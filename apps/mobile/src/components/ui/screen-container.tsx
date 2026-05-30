import { StyleSheet, View, type ViewProps } from "react-native";
import { colors, spacing } from "@/theme/tokens";

type ScreenContainerProps = ViewProps & {
  padded?: boolean;
};

export function ScreenContainer({
  padded = true,
  style,
  children,
  ...props
}: ScreenContainerProps) {
  return (
    <View
      style={[styles.root, padded && styles.padded, style]}
      {...props}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  padded: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
    gap: spacing.lg,
  },
});
