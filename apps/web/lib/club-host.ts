const PLATFORM_HOSTS = new Set(["localhost", "127.0.0.1"]);

export function resolveClubSlugFromHostname(hostname: string): string | null {
  const host = hostname.split(":")[0]?.toLowerCase() ?? "";

  if (PLATFORM_HOSTS.has(host)) {
    return null;
  }

  if (host.endsWith(".localhost")) {
    const slug = host.replace(/\.localhost$/, "");
    return slug || null;
  }

  if (host.endsWith(".nasaq.com")) {
    const slug = host.replace(/\.nasaq\.com$/, "");
    if (!slug || slug === "www" || slug === "app") {
      return null;
    }
    return slug;
  }

  return null;
}

export function getClubSlugForApi(): string | null {
  if (typeof window === "undefined") {
    return process.env.NEXT_PUBLIC_DEV_CLUB_SLUG ?? null;
  }

  const fromHost = resolveClubSlugFromHostname(window.location.hostname);
  if (fromHost) {
    return fromHost;
  }

  return process.env.NEXT_PUBLIC_DEV_CLUB_SLUG ?? null;
}
