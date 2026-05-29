import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import type { INestApplication } from "@nestjs/common";
import { AuthService } from "../src/auth/auth.service.js";
import { createTestApp } from "./create-test-app.js";
import { TestClubAccessController } from "./test-club-access.controller.js";

describe("Auth guards", () => {
  let app: INestApplication;
  let authService: AuthService;

  beforeAll(async () => {
    app = await createTestApp({ controllers: [TestClubAccessController] });
    authService = app.get(AuthService);
  });

  afterAll(async () => {
    await app.close();
  });

  it("returns 401 without token", async () => {
    const response = await request(app.getHttpServer()).get("/v1/me");

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe("unauthorized");
  });

  it("returns current user for valid token", async () => {
    const token = authService.signAccessToken({
      sub: "user-1",
      club_id: "club-1",
      role: "admin",
    });

    const response = await request(app.getHttpServer())
      .get("/v1/me")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      userId: "user-1",
      clubId: "club-1",
      role: "admin",
    });
    expect(response.body.internalNote).toBeUndefined();
  });

  it("returns 403 for wrong role", async () => {
    const token = authService.signAccessToken({
      sub: "coach-1",
      club_id: "club-1",
      role: "coach",
    });

    const response = await request(app.getHttpServer())
      .get("/v1/clubs/club-1")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("forbidden");
  });

  it("returns 403 for cross-club access", async () => {
    const token = authService.signAccessToken({
      sub: "admin-1",
      club_id: "club-a",
      role: "admin",
    });

    const response = await request(app.getHttpServer())
      .get("/v1/clubs/club-b")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("forbidden");
  });

  it("allows access to matching club", async () => {
    const token = authService.signAccessToken({
      sub: "admin-1",
      club_id: "club-a",
      role: "admin",
    });

    const response = await request(app.getHttpServer())
      .get("/v1/clubs/club-a")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ clubId: "club-a" });
  });
});
