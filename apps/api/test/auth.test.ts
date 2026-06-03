import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import type { INestApplication } from "@nestjs/common";
import { getRepositoryToken } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { AuthService } from "../src/auth/auth.service.js";
import { ClubEntity } from "../src/clubs/entities/club.entity.js";
import { ClubMembershipEntity } from "../src/clubs/entities/club-membership.entity.js";
import { UserEntity } from "../src/users/entities/user.entity.js";
import { createTestApp } from "./create-test-app.js";
import { TestClubAccessController } from "./test-club-access.controller.js";

const CLUB_ONE_ID = "11111111-1111-4111-8111-111111111111";
const CLUB_A_ID = "22222222-2222-4222-8222-222222222222";
const CLUB_B_ID = "33333333-3333-4333-8333-333333333333";

describe("Auth guards", () => {
  let app: INestApplication;
  let authService: AuthService;
  let adminUserId: string;
  let coachUserId: string;
  let clubAdminUserId: string;

  beforeAll(async () => {
    app = await createTestApp({ controllers: [TestClubAccessController] });
    authService = app.get(AuthService);

    const users = app.get<Repository<UserEntity>>(getRepositoryToken(UserEntity));
    const clubs = app.get<Repository<ClubEntity>>(getRepositoryToken(ClubEntity));
    const memberships = app.get<Repository<ClubMembershipEntity>>(
      getRepositoryToken(ClubMembershipEntity),
    );

    await clubs.save([
      {
        id: CLUB_ONE_ID,
        name: "Club One",
        slug: "club-one",
        status: "active",
        plan: "free",
        settings: {},
        listedInPicker: true,
        tenantSchemaVersion: 1,
      },
      {
        id: CLUB_A_ID,
        name: "Club A",
        slug: "club-a",
        status: "active",
        plan: "free",
        settings: {},
        listedInPicker: true,
        tenantSchemaVersion: 1,
      },
      {
        id: CLUB_B_ID,
        name: "Club B",
        slug: "club-b",
        status: "active",
        plan: "free",
        settings: {},
        listedInPicker: true,
        tenantSchemaVersion: 1,
      },
    ]);

    const adminUser = await users.save({
      phone: "+962791000001",
      isNasaqAdmin: false,
      isSystem: false,
    });
    const coachUser = await users.save({
      phone: "+962791000002",
      isNasaqAdmin: false,
      isSystem: false,
    });
    const clubAdminUser = await users.save({
      phone: "+962791000003",
      isNasaqAdmin: false,
      isSystem: false,
    });

    adminUserId = adminUser.id;
    coachUserId = coachUser.id;
    clubAdminUserId = clubAdminUser.id;

    await memberships.save([
      {
        userId: adminUserId,
        clubId: CLUB_ONE_ID,
        role: "admin",
        isSuperAdmin: false,
        status: "active",
      },
      {
        userId: coachUserId,
        clubId: CLUB_ONE_ID,
        role: "coach",
        isSuperAdmin: false,
        status: "active",
      },
      {
        userId: clubAdminUserId,
        clubId: CLUB_A_ID,
        role: "admin",
        isSuperAdmin: false,
        status: "active",
      },
    ]);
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
      sub: adminUserId,
      club_id: CLUB_ONE_ID,
      role: "admin",
    });

    const response = await request(app.getHttpServer())
      .get("/v1/me")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      userId: adminUserId,
      clubId: CLUB_ONE_ID,
      role: "admin",
    });
    expect(response.body.internalNote).toBeUndefined();
  });

  it("returns 403 for wrong role", async () => {
    const token = authService.signAccessToken({
      sub: coachUserId,
      club_id: CLUB_ONE_ID,
      role: "coach",
    });

    const response = await request(app.getHttpServer())
      .get(`/v1/clubs/${CLUB_ONE_ID}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("forbidden");
  });

  it("returns 403 for cross-club access", async () => {
    const token = authService.signAccessToken({
      sub: clubAdminUserId,
      club_id: CLUB_A_ID,
      role: "admin",
    });

    const response = await request(app.getHttpServer())
      .get(`/v1/clubs/${CLUB_B_ID}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("forbidden");
  });

  it("allows access to matching club", async () => {
    const token = authService.signAccessToken({
      sub: clubAdminUserId,
      club_id: CLUB_A_ID,
      role: "admin",
    });

    const response = await request(app.getHttpServer())
      .get(`/v1/clubs/${CLUB_A_ID}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ clubId: CLUB_A_ID });
  });
});
