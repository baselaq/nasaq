import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import type { INestApplication } from "@nestjs/common";
import { AuthService } from "../src/auth/auth.service.js";
import { MockSmsProvider } from "../src/auth/providers/mock-sms.provider.js";
import { SMS_PROVIDER } from "../src/auth/providers/sms-provider.interface.js";
import { MembersService } from "../src/members/members.service.js";
import { createTestApp } from "./create-test-app.js";

describe("Members API", () => {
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
    const token = await adminToken("+962799999020");

    const team = await request(app.getHttpServer())
      .post("/v1/teams")
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "U16" });

    const create = await request(app.getHttpServer())
      .post("/v1/members")
      .set("Authorization", `Bearer ${token}`)
      .send({ ...adultMember, teamIds: [team.body.id] });

    expect(create.status).toBe(201);
    expect(create.body.name).toBe("Ahmad Ali");
    expect(create.body.teamIds).toEqual([team.body.id]);

    const list = await request(app.getHttpServer())
      .get("/v1/members?search=ahmad&sport=football&status=active")
      .set("Authorization", `Bearer ${token}`);

    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);

    const filteredByTeam = await request(app.getHttpServer())
      .get(`/v1/members?teamId=${team.body.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(filteredByTeam.status).toBe(200);
    expect(filteredByTeam.body).toHaveLength(1);

    const detail = await request(app.getHttpServer())
      .get(`/v1/members/${create.body.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(detail.status).toBe(200);
    expect(detail.body.id).toBe(create.body.id);

    const update = await request(app.getHttpServer())
      .patch(`/v1/members/${create.body.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ status: "inactive", name: "Ahmad Ali Updated" });

    expect(update.status).toBe(200);
    expect(update.body.status).toBe("inactive");
    expect(update.body.name).toBe("Ahmad Ali Updated");
  });

  it("rejects minors without guardian_phone", async () => {
    const token = await adminToken("+962799999021");

    const response = await request(app.getHttpServer())
      .post("/v1/members")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Minor Player",
        dob: "2010-01-01",
        contactPhone: "+962791111111",
        sport: "football",
      });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("guardian_required");
  });

  it("allows minors with guardian_phone", async () => {
    const token = await adminToken("+962799999022");

    const response = await request(app.getHttpServer())
      .post("/v1/members")
      .set("Authorization", `Bearer ${token}`)
      .send(minorMember);

    expect(response.status).toBe(201);
    expect(response.body.guardianPhone).toBe("+962792222222");
  });

  it("blocks free-tier club from creating member 31", async () => {
    const token = await adminToken("+962799999023");
    const me = await request(app.getHttpServer())
      .get("/v1/me")
      .set("Authorization", `Bearer ${token}`);

    const membersService = app.get(MembersService);

    for (let index = 0; index < 30; index += 1) {
      await membersService.create(me.body.clubId, {
        name: `Member ${index}`,
        dob: "1990-05-15",
        contactPhone: `+9627900000${String(index).padStart(2, "0")}`,
        sport: "football",
        status: "active",
      });
    }

    const blocked = await request(app.getHttpServer())
      .post("/v1/members")
      .set("Authorization", `Bearer ${token}`)
      .send({
        ...adultMember,
        name: "Member 31",
        contactPhone: "+962799999999",
      });

    expect(blocked.status).toBe(403);
    expect(blocked.body.error.code).toBe("tier_limit_reached");
    expect(blocked.body.error.metadata).toMatchObject({
      limit: "members",
      upgradeCta: true,
    });
  });

  it("returns 403 for coach role on create", async () => {
    const token = await adminToken("+962799999024");
    const me = await request(app.getHttpServer())
      .get("/v1/me")
      .set("Authorization", `Bearer ${token}`);

    const coachToken = authService.signAccessToken({
      sub: "coach-user-id",
      club_id: me.body.clubId,
      role: "coach",
    });

    const response = await request(app.getHttpServer())
      .post("/v1/members")
      .set("Authorization", `Bearer ${coachToken}`)
      .send(adultMember);

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("forbidden");
  });
});
