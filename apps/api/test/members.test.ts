import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import type { INestApplication } from "@nestjs/common";
import { AuthService } from "../src/auth/auth.service.js";
import { MembersService } from "../src/members/members.service.js";
import { createTestApp } from "./create-test-app.js";
import {
  clubHeaders,
  provisionAndLoginSuperAdmin,
} from "./provision-club.js";

describe("Members API", () => {
  let app: INestApplication;
  let authService: AuthService;

  beforeAll(async () => {
    app = await createTestApp();
    authService = app.get(AuthService);
  });

  afterAll(async () => {
    await app.close();
  });

  const adultMember = {
    name: "Ahmad Ali",
    dob: "1990-05-15",
    contactPhone: "+962791234567",
    sport: "football",
    status: "active" as const,
  };

  const minorMember = {
    name: "Omar Hassan",
    dob: "2010-01-01",
    contactPhone: "+962791111111",
    guardianPhone: "+962792222222",
    sport: "football",
    status: "pending" as const,
  };

  it("creates, lists, updates, and deactivates members for admin", async () => {
    const { slug, token } = await provisionAndLoginSuperAdmin(app, {
      name: "Members Club",
      slug: "members-club",
      superAdminPhone: "+962799999020",
    });

    const team = await request(app.getHttpServer())
      .post("/v1/teams")
      .set(clubHeaders(slug, token))
      .send({ name: "U16" });

    const create = await request(app.getHttpServer())
      .post("/v1/members")
      .set(clubHeaders(slug, token))
      .send({ ...adultMember, teamIds: [team.body.id] });

    expect(create.status).toBe(201);
    expect(create.body.name).toBe("Ahmad Ali");
    expect(create.body.teamIds).toEqual([team.body.id]);

    const list = await request(app.getHttpServer())
      .get("/v1/members?search=ahmad&sport=football&status=active")
      .set(clubHeaders(slug, token));

    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);

    const update = await request(app.getHttpServer())
      .patch(`/v1/members/${create.body.id}`)
      .set(clubHeaders(slug, token))
      .send({ status: "inactive", name: "Ahmad Ali Updated" });

    expect(update.status).toBe(200);
    expect(update.body.status).toBe("inactive");
  });

  it("rejects minors without guardian_phone", async () => {
    const { slug, token } = await provisionAndLoginSuperAdmin(app, {
      name: "Guardian Club",
      slug: "guardian-club",
      superAdminPhone: "+962799999021",
    });

    const response = await request(app.getHttpServer())
      .post("/v1/members")
      .set(clubHeaders(slug, token))
      .send({
        name: "Minor Player",
        dob: "2010-01-01",
        contactPhone: "+962791111111",
        sport: "football",
      });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("guardian_required");
  });

  it("blocks free-tier club from creating member 31", async () => {
    const { id, slug, token } = await provisionAndLoginSuperAdmin(app, {
      name: "Limit Club",
      slug: "limit-club",
      superAdminPhone: "+962799999023",
    });

    const membersService = app.get(MembersService);

    for (let index = 0; index < 30; index += 1) {
      await membersService.create(id, {
        name: `Member ${index}`,
        dob: "1990-05-15",
        contactPhone: `+9627900000${String(index).padStart(2, "0")}`,
        sport: "football",
        status: "active",
      });
    }

    const blocked = await request(app.getHttpServer())
      .post("/v1/members")
      .set(clubHeaders(slug, token))
      .send({
        ...adultMember,
        name: "Member 31",
        contactPhone: "+962799999999",
      });

    expect(blocked.status).toBe(403);
    expect(blocked.body.error.code).toBe("tier_limit_reached");
  });
});
