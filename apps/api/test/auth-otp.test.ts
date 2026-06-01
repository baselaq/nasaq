import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import type { INestApplication } from "@nestjs/common";
import { MockSmsProvider } from "../src/auth/providers/mock-sms.provider.js";
import { SMS_PROVIDER } from "../src/auth/providers/sms-provider.interface.js";
import { createTestApp } from "./create-test-app.js";
import {
  clubHeaders,
  loginClubStaff,
  provisionActiveClub,
} from "./provision-club.js";

describe("POST /v1/auth/otp/send", () => {
  let app: INestApplication;
  let smsProvider: MockSmsProvider;

  beforeAll(async () => {
    app = await createTestApp();
    smsProvider = app.get<MockSmsProvider>(SMS_PROVIDER);
  });

  afterAll(async () => {
    await app.close();
  });

  it("accepts a valid +962 phone and dispatches otp via sms provider", async () => {
    const response = await request(app.getHttpServer())
      .post("/v1/auth/otp/send")
      .send({ phone: "+962791234567" });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ ok: true });
    expect(smsProvider.lastPhone).toBe("+962791234567");
    expect(smsProvider.lastCode).toMatch(/^\d{6}$/);
  });
});

describe("POST /v1/auth/otp/verify", () => {
  let app: INestApplication;
  let smsProvider: MockSmsProvider;

  beforeAll(async () => {
    app = await createTestApp();
    smsProvider = app.get<MockSmsProvider>(SMS_PROVIDER);
  });

  afterAll(async () => {
    await app.close();
  });

  it("rejects verify without club host context", async () => {
    const phone = "+962799999001";

    await request(app.getHttpServer())
      .post("/v1/auth/otp/send")
      .send({ phone });

    const response = await request(app.getHttpServer())
      .post("/v1/auth/otp/verify")
      .send({ phone, code: smsProvider.lastCode });

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("club_context_required");
  });

  it("issues a club-scoped token for super admin on active club", async () => {
    const phone = "+962799999002";
    const club = await provisionActiveClub(app, {
      name: "OTP Club",
      slug: "otp-club",
      superAdminPhone: phone,
    });

    const token = await loginClubStaff(app, club.slug, phone);

    const me = await request(app.getHttpServer())
      .get("/v1/me")
      .set(clubHeaders(club.slug, token));

    expect(me.status).toBe(200);
    expect(me.body.role).toBe("admin");
    expect(me.body.clubId).toBe(club.id);
  });
});
