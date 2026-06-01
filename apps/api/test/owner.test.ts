import { ForbiddenException } from "@nestjs/common";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import type { INestApplication } from "@nestjs/common";
import { UsersService } from "../src/users/users.service.js";
import { createTestApp } from "./create-test-app.js";
import {
  loginOwner,
  provisionAndLoginSuperAdmin,
} from "./provision-club.js";

describe("Owner API", () => {
  let app: INestApplication;
  let usersService: UsersService;

  beforeAll(async () => {
    app = await createTestApp();
    usersService = app.get(UsersService);
  });

  afterAll(async () => {
    await app.close();
  });

  it("logs in owner with password and lists all clubs", async () => {
    await provisionAndLoginSuperAdmin(app, {
      name: "Owner List Club",
      slug: "owner-list-club",
      superAdminPhone: "+962799999030",
    });

    const ownerToken = await loginOwner(app);

    const clubs = await request(app.getHttpServer())
      .get("/v1/ops/clubs")
      .set("Authorization", `Bearer ${ownerToken}`);

    expect(clubs.status).toBe(200);
    expect(clubs.body.length).toBeGreaterThan(0);
  });

  it("rejects invalid owner password", async () => {
    const response = await request(app.getHttpServer())
      .post("/v1/owner/login")
      .send({ password: "wrong-password-123" });

    expect(response.status).toBe(401);
  });

  it("blocks club admins from ops routes", async () => {
    const { slug, token } = await provisionAndLoginSuperAdmin(app, {
      name: "Blocked Ops Club",
      slug: "blocked-ops",
      superAdminPhone: "+962799999031",
    });

    const response = await request(app.getHttpServer())
      .get("/v1/ops/clubs")
      .set("Authorization", `Bearer ${token}`)
      .set("X-Club-Slug", slug);

    expect(response.status).toBe(403);
  });

  it("protects the seeded owner from deletion", async () => {
    const owner = await usersService.ensureOwnerUser();

    await expect(
      usersService.assertCanDeleteUser(owner.id),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });
});
