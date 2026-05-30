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

export function getApiHostLabel(): string {
  return Constants.expoConfig?.extra?.apiUrl ?? getApiBaseUrl();
}
