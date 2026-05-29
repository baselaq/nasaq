import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import type { INestApplication } from "@nestjs/common";
import { MockSmsProvider } from "../src/auth/providers/mock-sms.provider.js";
import { SMS_PROVIDER } from "../src/auth/providers/sms-provider.interface.js";
import { createTestApp } from "./create-test-app.js";

const validPhone = "+962791234567";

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
      .send({ phone: validPhone });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ ok: true });
    expect(smsProvider.lastPhone).toBe(validPhone);
    expect(smsProvider.lastCode).toMatch(/^\d{6}$/);
  });

  it("rejects an invalid phone number", async () => {
    const response = await request(app.getHttpServer())
      .post("/v1/auth/otp/send")
      .send({ phone: "+14155552671" });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("validation_failed");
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

  it("rejects an incorrect otp code", async () => {
    await request(app.getHttpServer())
      .post("/v1/auth/otp/send")
      .send({ phone: validPhone });

    const response = await request(app.getHttpServer())
      .post("/v1/auth/otp/verify")
      .send({ phone: validPhone, code: "000000" });

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe("invalid_otp");
  });

  it("issues a setup token for a new user", async () => {
    const phone = "+962799999001";

    await request(app.getHttpServer())
      .post("/v1/auth/otp/send")
      .send({ phone });

    const response = await request(app.getHttpServer())
      .post("/v1/auth/otp/verify")
      .send({ phone, code: smsProvider.lastCode });

    expect(response.status).toBe(200);
    expect(response.body.requiresClubSetup).toBe(true);
    expect(response.body.accessToken).toBeTypeOf("string");
  });
});

describe("POST /v1/clubs/bootstrap", () => {
  let app: INestApplication;
  let smsProvider: MockSmsProvider;

  beforeAll(async () => {
    app = await createTestApp();
    smsProvider = app.get<MockSmsProvider>(SMS_PROVIDER);
  });

  afterAll(async () => {
    await app.close();
  });

  async function setupToken(phone: string): Promise<string> {
    await request(app.getHttpServer())
      .post("/v1/auth/otp/send")
      .send({ phone });

    const verify = await request(app.getHttpServer())
      .post("/v1/auth/otp/verify")
      .send({ phone, code: smsProvider.lastCode });

    return verify.body.accessToken as string;
  }

  it("creates a free-tier club and admin membership", async () => {
    const token = await setupToken("+962799999002");

    const response = await request(app.getHttpServer())
      .post("/v1/clubs/bootstrap")
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "Amman FC" });

    expect(response.status).toBe(201);
    expect(response.body.club).toMatchObject({
      name: "Amman FC",
      plan: "free",
    });
    expect(response.body.accessToken).toBeTypeOf("string");

    const me = await request(app.getHttpServer())
      .get("/v1/me")
      .set("Authorization", `Bearer ${response.body.accessToken}`);

    expect(me.status).toBe(200);
    expect(me.body.role).toBe("admin");
    expect(me.body.clubId).toBe(response.body.club.id);
  });
});

describe("POST /v1/auth/otp/verify returning user", () => {
  let app: INestApplication;
  let smsProvider: MockSmsProvider;

  beforeAll(async () => {
    app = await createTestApp();
    smsProvider = app.get<MockSmsProvider>(SMS_PROVIDER);
  });

  afterAll(async () => {
    await app.close();
  });

  it("skips club setup when admin membership already exists", async () => {
    const phone = "+962799999003";

    await request(app.getHttpServer())
      .post("/v1/auth/otp/send")
      .send({ phone });

    const firstVerify = await request(app.getHttpServer())
      .post("/v1/auth/otp/verify")
      .send({ phone, code: smsProvider.lastCode });

    const bootstrap = await request(app.getHttpServer())
      .post("/v1/clubs/bootstrap")
      .set("Authorization", `Bearer ${firstVerify.body.accessToken}`)
      .send({ name: "Existing Club" });

    await request(app.getHttpServer())
      .post("/v1/auth/otp/send")
      .send({ phone });

    const returningVerify = await request(app.getHttpServer())
      .post("/v1/auth/otp/verify")
      .send({ phone, code: smsProvider.lastCode });

    expect(returningVerify.status).toBe(200);
    expect(returningVerify.body.requiresClubSetup).toBe(false);
    expect(returningVerify.body.accessToken).toBeTypeOf("string");

    const me = await request(app.getHttpServer())
      .get("/v1/me")
      .set("Authorization", `Bearer ${returningVerify.body.accessToken}`);

    expect(me.body.clubId).toBe(bootstrap.body.club.id);
  });
});
