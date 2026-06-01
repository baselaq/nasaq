import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useAuth } from "@/lib/auth-context";
import { useTeamScope } from "@/lib/team-context";
import { useI18n } from "@/i18n/i18n-context";
import { colors, radius, spacing } from "@/theme/tokens";

export function TeamSwitcher() {
  const { me } = useAuth();
  const { teams, activeTeamId, setActiveTeamId, loading } = useTeamScope();
  const { t, isRtl } = useI18n();

  if (loading || teams.length === 0) {
    return null;
  }

  const showAllTeams = me?.role === "admin";

  return (
    <View style={styles.wrap}>
      <Text style={[styles.label, { textAlign: isRtl ? "right" : "left" }]}>
        {t("teamSwitcherLabel")}
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[
          styles.row,
          { flexDirection: isRtl ? "row-reverse" : "row" },
        ]}
      >
        {showAllTeams ? (
          <Chip
            label={t("allTeams")}
            selected={activeTeamId === null}
            onPress={() => setActiveTeamId(null)}
          />
        ) : null}
        {teams.map((team) => (
          <Chip
            key={team.id}
            label={team.name}
            selected={activeTeamId === team.id}
            onPress={() => setActiveTeamId(team.id)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, selected ? styles.chipSelected : undefined]}
    >
      <Text style={[styles.chipText, selected ? styles.chipTextSelected : undefined]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.xs,
  },
  label: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: "600",
  },
  row: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    backgroundColor: colors.surface,
  },
  chipSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  chipText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "500",
  },
  chipTextSelected: {
    color: colors.primary,
    fontWeight: "600",
  },
});
