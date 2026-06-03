import { Redirect, Tabs } from "expo-router";
import { useAuth } from "@/lib/auth-context";
import { canManageFees, canManageMembers, isCoach } from "@/lib/role-access";
import { useI18n } from "@/i18n/i18n-context";
import { colors } from "@/theme/tokens";

export default function TabsLayout() {
  const { status, me } = useAuth();
  const { t } = useI18n();

  if (status === "needs-club-picker") {
    return <Redirect href="/club-picker" />;
  }

  if (status === "unauthenticated") {
    return <Redirect href="/login" />;
  }

  const showRoster = canManageMembers(me);
  const showFees = canManageFees(me);
  const showAttendanceTab = isCoach(me) || !showRoster;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
      }}
    >
      <Tabs.Screen name="dashboard" options={{ title: t("tabDashboard") }} />
      {showRoster ? (
        <Tabs.Screen name="members" options={{ title: t("tabRoster") }} />
      ) : (
        <Tabs.Screen name="members" options={{ href: null }} />
      )}
      <Tabs.Screen name="events" options={{ title: t("tabCalendar") }} />
      {showAttendanceTab ? (
        <Tabs.Screen name="attendance" options={{ title: t("tabAttendance") }} />
      ) : (
        <Tabs.Screen name="attendance" options={{ href: null }} />
      )}
      {showFees ? (
        <Tabs.Screen name="fees" options={{ title: t("tabFees") }} />
      ) : (
        <Tabs.Screen name="fees" options={{ href: null }} />
      )}
      <Tabs.Screen
        name="announcements"
        options={{ title: t("tabAnnouncements") }}
      />
    </Tabs>
  );
}
