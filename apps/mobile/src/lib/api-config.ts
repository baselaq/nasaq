import Constants from "expo-constants";
import { Platform } from "react-native";

function resolveDefaultApiUrl(): string {
  if (Platform.OS === "android") {
    return "http://10.0.2.2:3000/v1";
  }

  return "http://localhost:3000/v1";
}

export function getApiBaseUrl(): string {
  const configured = process.env.EXPO_PUBLIC_API_URL;
  if (configured) {
    return configured.replace(/\/$/, "");
  }

  return resolveDefaultApiUrl();
}

export function getPlatformApiUrl(): string {
  const configured = process.env.EXPO_PUBLIC_PLATFORM_API_URL;
  if (configured) {
    return configured.replace(/\/$/, "");
  }

  return getApiBaseUrl();
}

export function getApiHostLabel(): string {
  return Constants.expoConfig?.extra?.apiUrl ?? getApiBaseUrl();
}

export function getClubApiUrl(slug: string): string {
  const configured = process.env.EXPO_PUBLIC_CLUB_API_URL_TEMPLATE;
  if (configured) {
    return configured.replace("{slug}", slug).replace(/\/$/, "");
  }

  return getApiBaseUrl();
}
