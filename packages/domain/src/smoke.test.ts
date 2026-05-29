import { describe, expect, it } from "vitest";
import { domainVersion } from "./index";

describe("domain package", () => {
  it("exposes a version for the test harness", () => {
    expect(domainVersion).toBe("0.0.1");
  });
});
