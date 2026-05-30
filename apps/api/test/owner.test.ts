import { ForbiddenException } from "@nestjs/common";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import type { INestApplication } from "@nestjs/common";
import { AuthService } from "../src/auth/auth.service.js";
import { MockSmsProvider } from "../src/auth/providers/mock-sms.provider.js";
import { SMS_PROVIDER } from "../src/auth/providers/sms-provider.interface.js";
import { UsersService } from "../src/users/users.service.js";
import { createTestApp } from "./create-test-app.js";

describe("Owner API", () => {
  let app: INestApplication;
  let smsProvider: MockSmsProvider;
  let authService: AuthService;
  let usersService: UsersService;

  beforeAll(async () => {
    app = await createTestApp();
    smsProvider = app.get<MockSmsProvider>(SMS_PROVIDER);
    authService = app.get(AuthService);
    usersService = app.get(UsersService);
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

  it("logs in owner with password and lists all clubs", async () => {
    const adminOne = await adminToken("+962799999030");
    await request(app.getHttpServer())
      .post("/v1/teams")
      .set("Authorization", `Bearer ${adminOne}`)
      .send({ name: "Seniors" });

    const login = await request(app.getHttpServer())
      .post("/v1/owner/login")
      .send({ password: "nasaq-owner-1878" });

    expect(login.status).toBe(200);
    expect(login.body.accessToken).toBeTruthy();

    const me = await request(app.getHttpServer())
      .get("/v1/me")
      .set("Authorization", `Bearer ${login.body.accessToken}`);

    expect(me.status).toBe(200);
    expect(me.body.role).toBe("nasaq_admin");

    const clubs = await request(app.getHttpServer())
      .get("/v1/ops/clubs")
      .set("Authorization", `Bearer ${login.body.accessToken}`);

    expect(clubs.status).toBe(200);
    expect(clubs.body.length).toBeGreaterThan(0);
    expect(clubs.body[0]).toMatchObject({
      memberCount: expect.any(Number),
      teamCount: expect.any(Number),
    });
  });

  it("rejects invalid owner password", async () => {
    const response = await request(app.getHttpServer())
      .post("/v1/owner/login")
      .send({ password: "wrong-password-123" });

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe("invalid_owner_credentials");
  });

  it("blocks club admins from ops routes", async () => {
    const token = await adminToken("+962799999031");

    const response = await request(app.getHttpServer())
      .get("/v1/ops/clubs")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(403);
  });

  it("lets owner act on a club with X-Club-Id", async () => {
    const adminTokenValue = await adminToken("+962799999032");
    const me = await request(app.getHttpServer())
      .get("/v1/me")
      .set("Authorization", `Bearer ${adminTokenValue}`);

    const ownerLogin = await request(app.getHttpServer())
      .post("/v1/owner/login")
      .send({ password: "nasaq-owner-1878" });

    const teams = await request(app.getHttpServer())
      .get("/v1/teams")
      .set("Authorization", `Bearer ${ownerLogin.body.accessToken}`)
      .set("X-Club-Id", me.body.clubId);

    expect(teams.status).toBe(200);
    expect(Array.isArray(teams.body)).toBe(true);
  });

  it("protects the seeded owner from deletion", async () => {
    const owner = await usersService.ensureOwnerUser();

    await expect(
      usersService.assertCanDeleteUser(owner.id),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });
});
