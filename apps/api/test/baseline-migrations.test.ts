import { describe, expect, it } from "vitest";
import { resolveBaselineDecision } from "../src/database/baseline-migrations.js";

describe("resolveBaselineDecision", () => {
  it("skips when migrations are already recorded", () => {
    expect(
      resolveBaselineDecision({
        usersTableExists: true,
        recordedMigrationCount: 3,
      }),
    ).toBe("skip");
  });

  it("baselines when schema exists but migration history is empty", () => {
    expect(
      resolveBaselineDecision({
        usersTableExists: true,
        recordedMigrationCount: 0,
      }),
    ).toBe("baseline");
  });

  it("runs fresh migrations on an empty database", () => {
    expect(
      resolveBaselineDecision({
        usersTableExists: false,
        recordedMigrationCount: 0,
      }),
    ).toBe("fresh");
  });
});
