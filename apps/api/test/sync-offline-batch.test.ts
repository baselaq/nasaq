import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import type { INestApplication } from "@nestjs/common";
import { createTestApp } from "./create-test-app.js";
import { clubHeaders, provisionAndLoginSuperAdmin } from "./provision-club.js";

describe("Sync offline batch", () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it("syncs open-session marks and drops locked-session marks", async () => {
    const { slug, token } = await provisionAndLoginSuperAdmin(app, {
      name: "Offline Sync Club",
      slug: "offline-sync-club",
      superAdminPhone: "+962799999601",
      plan: "standard",
    });

    const team = await request(app.getHttpServer())
      .post("/v1/teams")
      .set(clubHeaders(slug, token))
      .send({ name: "Offline Team" });
    expect(team.status).toBe(201);

    const member = await request(app.getHttpServer())
      .post("/v1/members")
      .set(clubHeaders(slug, token))
      .send({
        name: "Offline Member",
        dob: "2000-01-01",
        contactPhone: "+962799999688",
        sport: "football",
        teamIds: [team.body.id],
      });
    expect(member.status).toBe(201);

    const openEvent = await request(app.getHttpServer())
      .post("/v1/events")
      .set(clubHeaders(slug, token))
      .send({
        teamId: team.body.id,
        type: "training",
        title: "Open session",
        startAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
        endAt: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
      });
    expect(openEvent.status).toBe(201);

    const lockedEvent = await request(app.getHttpServer())
      .post("/v1/events")
      .set(clubHeaders(slug, token))
      .send({
        teamId: team.body.id,
        type: "training",
        title: "Locked session",
        startAt: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
        endAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
      });
    expect(lockedEvent.status).toBe(201);

    const clientTimestamp = new Date().toISOString();
    const batch = await request(app.getHttpServer())
      .post("/v1/sync/offline-batch")
      .set(clubHeaders(slug, token))
      .send({
        marks: [
          {
            eventId: openEvent.body.id,
            memberId: member.body.id,
            status: "present",
            clientTimestamp,
          },
          {
            eventId: lockedEvent.body.id,
            memberId: member.body.id,
            status: "absent",
            clientTimestamp,
          },
        ],
      });

    expect(batch.status).toBe(200);
    expect(batch.body.synced).toBe(1);
    expect(batch.body.dropped).toBe(1);
    expect(batch.body.code).toBe("session_locked");
  });
});
