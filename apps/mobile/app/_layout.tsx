import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { I18nProvider } from "@/i18n/i18n-context";
import { AuthProvider } from "@/lib/auth-context";
import { TeamProvider } from "@/lib/team-context";

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <I18nProvider>
        <AuthProvider>
          <TeamProvider>
            <StatusBar style="dark" />
            <Stack screenOptions={{ headerShown: false }} />
          </TeamProvider>
        </AuthProvider>
      </I18nProvider>
    </GestureHandlerRootView>
  );
}
