import { describe, expect, it } from "vitest";
import {
  activityEventMatchesTeam,
  buildActivityFeedSummary,
} from "../src/activity-feed/activity-feed-summary.js";

describe("activity-feed-summary", () => {
  it("builds human-readable summaries", () => {
    expect(
      buildActivityFeedSummary("member_created", { name: "Sara" }),
    ).toContain("Sara");
    expect(
      buildActivityFeedSummary("payment_confirmed", { referenceCode: "INV-1" }),
    ).toContain("INV-1");
  });

  it("matches team-scoped activity payloads", () => {
    expect(
      activityEventMatchesTeam({ teamId: "team-a" }, "team-a"),
    ).toBe(true);
    expect(
      activityEventMatchesTeam({ teamIds: ["team-b"] }, "team-b"),
    ).toBe(true);
    expect(
      activityEventMatchesTeam(
        { audienceType: "team", audienceRef: "team-c" },
        "team-c",
      ),
    ).toBe(true);
    expect(activityEventMatchesTeam({ teamId: "team-a" }, "team-b")).toBe(
      false,
    );
  });
});
