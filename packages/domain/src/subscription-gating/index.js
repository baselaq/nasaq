const FREE_MEMBER_LIMIT = 30;
const FREE_TEAM_LIMIT = 1;
const STANDARD_TEAM_LIMIT = 5;
export function canAddMember(club) {
    if (club.plan === "free" && club.memberCount >= FREE_MEMBER_LIMIT) {
        return {
            ok: false,
            code: "tier_limit_reached",
            metadata: { limit: "members", upgradeCta: true },
        };
    }
    return { ok: true };
}
export function canAddTeam(club) {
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
const STANDARD_FEATURES = ["fees", "attendance", "announcements"];
export function featureEnabled(club, feature) {
    if (club.plan === "standard") {
        return STANDARD_FEATURES.includes(feature);
    }
    return false;
}
