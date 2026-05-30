import { describe, expect, it } from "vitest";
import {
  isMinorMember,
  memberAgeYears,
  resolveNotificationPhone,
  validateCreateMemberInput,
} from "./index";

describe("memberAgeYears", () => {
  it("calculates age before birthday in the reference year", () => {
    const age = memberAgeYears("2010-06-15", new Date("2026-03-01"));
    expect(age).toBe(15);
  });

  it("calculates age after birthday in the reference year", () => {
    const age = memberAgeYears("2010-01-01", new Date("2026-05-30"));
    expect(age).toBe(16);
  });
});

describe("validateCreateMemberInput", () => {
  it("requires guardian_phone for minors", () => {
    const result = validateCreateMemberInput(
      { dob: "2010-01-01", guardianPhone: null },
      new Date("2026-05-30"),
    );

    expect(result).toEqual({ ok: false, code: "guardian_required" });
  });

  it("allows minors with guardian_phone", () => {
    const result = validateCreateMemberInput(
      { dob: "2010-01-01", guardianPhone: "+962791234567" },
      new Date("2026-05-30"),
    );

    expect(result).toEqual({ ok: true });
  });

  it("allows adults without guardian_phone", () => {
    const result = validateCreateMemberInput(
      { dob: "1990-01-01", guardianPhone: null },
      new Date("2026-05-30"),
    );

    expect(result).toEqual({ ok: true });
  });
});

describe("resolveNotificationPhone", () => {
  it("returns guardian_phone for minors", () => {
    const phone = resolveNotificationPhone(
      {
        dob: "2010-01-01",
        contactPhone: "+962791111111",
        guardianPhone: "+962792222222",
      },
      new Date("2026-05-30"),
    );

    expect(phone).toBe("+962792222222");
  });

  it("returns contact_phone for adults", () => {
    const phone = resolveNotificationPhone(
      {
        dob: "1990-01-01",
        contactPhone: "+962791111111",
        guardianPhone: null,
      },
      new Date("2026-05-30"),
    );

    expect(phone).toBe("+962791111111");
  });
});

describe("isMinorMember", () => {
  it("treats members under 18 as minors", () => {
    expect(isMinorMember("2010-01-01", new Date("2026-05-30"))).toBe(true);
    expect(isMinorMember("2000-01-01", new Date("2026-05-30"))).toBe(false);
  });
});
