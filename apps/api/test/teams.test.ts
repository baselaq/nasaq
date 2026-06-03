import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import type { INestApplication } from "@nestjs/common";
import { getRepositoryToken } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { AuthService } from "../src/auth/auth.service.js";
import { ClubMembershipEntity } from "../src/clubs/entities/club-membership.entity.js";
import { UsersService } from "../src/users/users.service.js";
import { createTestApp } from "./create-test-app.js";
import {
  clubHeaders,
  loginOwner,
  provisionAndLoginSuperAdmin,
} from "./provision-club.js";

describe("Teams API", () => {
  let app: INestApplication;
  let authService: AuthService;

  beforeAll(async () => {
    app = await createTestApp();
    authService = app.get(AuthService);
  });

  afterAll(async () => {
    await app.close();
  });

  it("lists, creates, renames, and deletes teams for admin", async () => {
    const { slug, token } = await provisionAndLoginSuperAdmin(app, {
      name: "Amman FC",
      slug: "amman-fc-teams",
      superAdminPhone: "+962799999010",
    });

    const create = await request(app.getHttpServer())
      .post("/v1/teams")
      .set(clubHeaders(slug, token))
      .send({ name: "U16" });

    expect(create.status).toBe(201);
    expect(create.body.name).toBe("U16");

    const list = await request(app.getHttpServer())
      .get("/v1/teams")
      .set(clubHeaders(slug, token));

    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);

    const rename = await request(app.getHttpServer())
      .patch(`/v1/teams/${create.body.id}`)
      .set(clubHeaders(slug, token))
      .send({ name: "U18" });

    expect(rename.status).toBe(200);
    expect(rename.body.name).toBe("U18");

    const remove = await request(app.getHttpServer())
      .delete(`/v1/teams/${create.body.id}`)
      .set(clubHeaders(slug, token));

    expect(remove.status).toBe(204);
  });

  it("blocks free-tier club from creating a second team", async () => {
    const { slug, token } = await provisionAndLoginSuperAdmin(app, {
      name: "Free Tier Club",
      slug: "free-tier-teams",
      superAdminPhone: "+962799999011",
    });

    await request(app.getHttpServer())
      .post("/v1/teams")
      .set(clubHeaders(slug, token))
      .send({ name: "First Team" });

    const second = await request(app.getHttpServer())
      .post("/v1/teams")
      .set(clubHeaders(slug, token))
      .send({ name: "Second Team" });

    expect(second.status).toBe(403);
    expect(second.body.error.code).toBe("tier_limit_reached");
    expect(second.body.error.metadata).toMatchObject({
      limit: "teams",
      upgradeCta: true,
    });
  });

  it("returns 403 for coach role", async () => {
    const { id, slug } = await provisionAndLoginSuperAdmin(app, {
      name: "Coach Scope Club",
      slug: "coach-scope",
      superAdminPhone: "+962799999012",
    });

    const usersService = app.get(UsersService);
    const coach = await usersService.findOrCreateByPhone("+962799999099");
    const membershipRepository = app.get<Repository<ClubMembershipEntity>>(
      getRepositoryToken(ClubMembershipEntity),
    );
    await membershipRepository.save({
      userId: coach.id,
      clubId: id,
      role: "coach",
      isSuperAdmin: false,
      status: "active",
    });

    const coachToken = authService.signAccessToken({
      sub: coach.id,
      club_id: id,
      slug,
      role: "coach",
    });

    const response = await request(app.getHttpServer())
      .get("/v1/teams")
      .set(clubHeaders(slug, coachToken));

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("forbidden");
  });
});

describe("Owner ops on platform host", () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it("lists clubs and reads tenant data with X-Club-Id", async () => {
    const club = await provisionAndLoginSuperAdmin(app, {
      name: "Owner Ops Club",
      slug: "owner-ops-club",
      superAdminPhone: "+962799999032",
    });

    await request(app.getHttpServer())
      .post("/v1/teams")
      .set(clubHeaders(club.slug, club.token))
      .send({ name: "Seniors" });

    const ownerToken = await loginOwner(app);

    const clubs = await request(app.getHttpServer())
      .get("/v1/ops/clubs")
      .set("Authorization", `Bearer ${ownerToken}`);

    expect(clubs.status).toBe(200);
    expect(clubs.body.length).toBeGreaterThan(0);

    const teams = await request(app.getHttpServer())
      .get("/v1/teams")
      .set("Authorization", `Bearer ${ownerToken}`)
      .set("X-Club-Id", club.id);

    expect(teams.status).toBe(200);
    expect(Array.isArray(teams.body)).toBe(true);
  });
});
