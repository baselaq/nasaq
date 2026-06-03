import { Platform } from "react-native";
import { registerPushDevice } from "@/lib/api-client";

export async function registerPushIfPossible(
  accessToken: string,
  clubSlug?: string | null,
): Promise<void> {
  try {
    const Notifications = await import("expo-notifications");
    const { status: existing } = await Notifications.getPermissionsAsync();
    let finalStatus = existing;
    if (existing !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== "granted") {
      return;
    }

    const projectId = process.env.EXPO_PUBLIC_EAS_PROJECT_ID;
    const pushToken = await Notifications.getExpoPushTokenAsync(
      projectId ? { projectId } : undefined,
    );

    await registerPushDevice(
      pushToken.data,
      accessToken,
      clubSlug,
      Platform.OS === "ios" ? "ios" : "android",
    );
  } catch {
    await registerPushDevice(
      `dev:${accessToken.slice(0, 12)}`,
      accessToken,
      clubSlug,
      "unknown",
    );
  }
}
