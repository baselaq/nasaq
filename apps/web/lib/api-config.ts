export function getApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL;
  if (configured) {
    return configured.replace(/\/$/, "");
  }

  return "http://localhost:3000/v1";
}

export function getPlatformApiUrl(): string {
  return getApiBaseUrl();
}
