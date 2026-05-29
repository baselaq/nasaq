import { describe, expect, it } from "vitest";
import {
  canAddMember,
  canAddTeam,
  featureEnabled,
} from "./index";

describe("canAddMember", () => {
  it("allows a free club under the member limit to add a member", () => {
    const result = canAddMember({
      plan: "free",
      memberCount: 0,
      teamCount: 0,
    });

    expect(result).toEqual({ ok: true });
  });

  it("blocks a free club at the member limit from adding another member", () => {
    const result = canAddMember({
      plan: "free",
      memberCount: 30,
      teamCount: 0,
    });

    expect(result).toEqual({
      ok: false,
      code: "tier_limit_reached",
      metadata: { limit: "members", upgradeCta: true },
    });
  });

  it("allows a standard club above the free member limit to add a member", () => {
    const result = canAddMember({
      plan: "standard",
      memberCount: 200,
      teamCount: 0,
    });

    expect(result).toEqual({ ok: true });
  });
});

describe("canAddTeam", () => {
  it("allows a free club under the team limit to add a team", () => {
    const result = canAddTeam({
      plan: "free",
      memberCount: 0,
      teamCount: 0,
    });

    expect(result).toEqual({ ok: true });
  });

  it("blocks a free club at the team limit from adding another team", () => {
    const result = canAddTeam({
      plan: "free",
      memberCount: 0,
      teamCount: 1,
    });

    expect(result).toEqual({
      ok: false,
      code: "tier_limit_reached",
      metadata: { limit: "teams", upgradeCta: true },
    });
  });

  it("allows a standard club under the team limit to add a team", () => {
    const result = canAddTeam({
      plan: "standard",
      memberCount: 0,
      teamCount: 4,
    });

    expect(result).toEqual({ ok: true });
  });

  it("blocks a standard club at the team limit from adding another team", () => {
    const result = canAddTeam({
      plan: "standard",
      memberCount: 0,
      teamCount: 5,
    });

    expect(result).toEqual({
      ok: false,
      code: "tier_limit_reached",
      metadata: { limit: "teams", upgradeCta: true },
    });
  });
});

describe("featureEnabled", () => {
  it("disables paid features on the free plan", () => {
    const club = { plan: "free" as const, memberCount: 0, teamCount: 0 };

    expect(featureEnabled(club, "fees")).toBe(false);
    expect(featureEnabled(club, "attendance")).toBe(false);
    expect(featureEnabled(club, "announcements")).toBe(false);
  });

  it("enables paid features on the standard plan", () => {
    const club = { plan: "standard" as const, memberCount: 0, teamCount: 0 };

    expect(featureEnabled(club, "fees")).toBe(true);
    expect(featureEnabled(club, "attendance")).toBe(true);
    expect(featureEnabled(club, "announcements")).toBe(true);
  });
});
