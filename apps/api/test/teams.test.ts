import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import type { INestApplication } from "@nestjs/common";
import { AuthService } from "../src/auth/auth.service.js";
import { MockSmsProvider } from "../src/auth/providers/mock-sms.provider.js";
import { SMS_PROVIDER } from "../src/auth/providers/sms-provider.interface.js";
import { createTestApp } from "./create-test-app.js";

describe("Teams API", () => {
  let app: INestApplication;
  let smsProvider: MockSmsProvider;
  let authService: AuthService;

  beforeAll(async () => {
    app = await createTestApp();
    smsProvider = app.get<MockSmsProvider>(SMS_PROVIDER);
    authService = app.get(AuthService);
  });

  afterAll(async () => {
    await app.close();
  });

  async function adminToken(phone: string): Promise<string> {
    await request(app.getHttpServer())
      .post("/v1/auth/otp/send")
      .send({ phone });

    const verify = await request(app.getHttpServer())
      .post("/v1/auth/otp/verify")
      .send({ phone, code: smsProvider.lastCode });

    const bootstrap = await request(app.getHttpServer())
      .post("/v1/clubs/bootstrap")
      .set("Authorization", `Bearer ${verify.body.accessToken}`)
      .send({ name: `Club ${phone}` });

    return bootstrap.body.accessToken as string;
  }

  it("lists, creates, renames, and deletes teams for admin", async () => {
    const token = await adminToken("+962799999010");

    const create = await request(app.getHttpServer())
      .post("/v1/teams")
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "U16" });

    expect(create.status).toBe(201);
    expect(create.body.name).toBe("U16");

    const list = await request(app.getHttpServer())
      .get("/v1/teams")
      .set("Authorization", `Bearer ${token}`);

    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);

    const rename = await request(app.getHttpServer())
      .patch(`/v1/teams/${create.body.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "U18" });

    expect(rename.status).toBe(200);
    expect(rename.body.name).toBe("U18");

    const remove = await request(app.getHttpServer())
      .delete(`/v1/teams/${create.body.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(remove.status).toBe(204);
  });

  it("blocks free-tier club from creating a second team", async () => {
    const token = await adminToken("+962799999011");

    await request(app.getHttpServer())
      .post("/v1/teams")
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "First Team" });

    const second = await request(app.getHttpServer())
      .post("/v1/teams")
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "Second Team" });

    expect(second.status).toBe(403);
    expect(second.body.error.code).toBe("tier_limit_reached");
    expect(second.body.error.metadata).toMatchObject({
      limit: "teams",
      upgradeCta: true,
    });
  });

  it("returns 403 for coach role", async () => {
    const token = await adminToken("+962799999012");
    const me = await request(app.getHttpServer())
      .get("/v1/me")
      .set("Authorization", `Bearer ${token}`);

    const coachToken = authService.signAccessToken({
      sub: "coach-user-id",
      club_id: me.body.clubId,
      role: "coach",
    });

    const response = await request(app.getHttpServer())
      .get("/v1/teams")
      .set("Authorization", `Bearer ${coachToken}`);

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("forbidden");
  });
});
