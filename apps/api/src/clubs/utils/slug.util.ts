const SLUG_PATTERN = /^[a-z0-9](?:[a-z0-9-]{1,30}[a-z0-9])?$/;

export function normalizeSlugInput(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
}

export function slugFromClubName(name: string): string {
  const base = normalizeSlugInput(name);
  if (base.length >= 3) {
    return base;
  }

  return `club-${base || "new"}`;
}

export function isValidSlug(slug: string): boolean {
  return slug.length >= 3 && slug.length <= 32 && SLUG_PATTERN.test(slug);
}

export function appendSlugSuffix(slug: string, suffix: number): string {
  const candidate = `${slug}-${suffix}`;
  if (candidate.length <= 32) {
    return candidate;
  }

  return `${slug.slice(0, 32 - String(suffix).length - 1)}-${suffix}`;
}
