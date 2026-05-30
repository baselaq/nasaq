import { describe, expect, it } from "vitest";
import { canAddTeam } from "@nasaq/domain";

describe("@nasaq/domain workspace package", () => {
  it("resolves canAddTeam through the public package entry", () => {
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
});
