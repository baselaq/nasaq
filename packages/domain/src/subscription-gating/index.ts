export type Plan = "free" | "standard";

export type Feature = "fees" | "attendance" | "announcements";

export type ClubLimits = {
  plan: Plan;
  memberCount: number;
  teamCount: number;
};

export type GateResult =
  | { ok: true }
  | {
      ok: false;
      code: "tier_limit_reached";
      metadata: { limit: string; upgradeCta: true };
    };

const FREE_MEMBER_LIMIT = 30;
const FREE_TEAM_LIMIT = 1;
const STANDARD_TEAM_LIMIT = 5;

export function canAddMember(club: ClubLimits): GateResult {
  if (club.plan === "free" && club.memberCount >= FREE_MEMBER_LIMIT) {
    return {
      ok: false,
      code: "tier_limit_reached",
      metadata: { limit: "members", upgradeCta: true },
    };
  }

  return { ok: true };
}

export function canAddTeam(club: ClubLimits): GateResult {
  const teamLimit = club.plan === "free" ? FREE_TEAM_LIMIT : STANDARD_TEAM_LIMIT;

  if (club.teamCount >= teamLimit) {
    return {
      ok: false,
      code: "tier_limit_reached",
      metadata: { limit: "teams", upgradeCta: true },
    };
  }

  return { ok: true };
}

const STANDARD_FEATURES: Feature[] = ["fees", "attendance", "announcements"];

export function featureEnabled(club: ClubLimits, feature: Feature): boolean {
  if (club.plan === "standard") {
    return STANDARD_FEATURES.includes(feature);
  }

  return false;
}
