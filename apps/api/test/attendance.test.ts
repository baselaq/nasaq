import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import type { INestApplication } from "@nestjs/common";
import { createTestApp } from "./create-test-app.js";
import { clubHeaders, provisionAndLoginSuperAdmin } from "./provision-club.js";

describe("Attendance API", () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it("marks attendance with RSVP pre-suggestion", async () => {
    const { slug, token } = await provisionAndLoginSuperAdmin(app, {
      name: "Attendance Club",
      slug: "attendance-club",
      superAdminPhone: "+962799999301",
      plan: "standard",
    });

    const team = await request(app.getHttpServer())
      .post("/v1/teams")
      .set(clubHeaders(slug, token))
      .send({ name: "Attendance Team" });
    expect(team.status).toBe(201);

    const member = await request(app.getHttpServer())
      .post("/v1/members")
      .set(clubHeaders(slug, token))
      .send({
        name: "Attendee",
        dob: "2001-05-05",
        contactPhone: "+962799999388",
        sport: "football",
        teamIds: [team.body.id],
      });
    expect(member.status).toBe(201);

    const event = await request(app.getHttpServer())
      .post("/v1/events")
      .set(clubHeaders(slug, token))
      .send({
        teamId: team.body.id,
        type: "training",
        title: "Practice",
        startAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
        endAt: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
      });
    expect(event.status).toBe(201);

    const rsvpLink = await request(app.getHttpServer())
      .post(`/v1/events/${event.body.id}/rsvp-links`)
      .set(clubHeaders(slug, token))
      .send({ memberId: member.body.id });
    expect(rsvpLink.status).toBe(201);

    await request(app.getHttpServer())
      .patch(`/v1/public/rsvp/${rsvpLink.body.token}`)
      .send({ status: "going" });

    const roster = await request(app.getHttpServer())
      .get(`/v1/events/${event.body.id}/attendance-roster`)
      .set(clubHeaders(slug, token));
    expect(roster.status).toBe(200);
    expect(roster.body.locked).toBe(false);
    expect(roster.body.roster[0].suggestedStatus).toBe("present");

    const marked = await request(app.getHttpServer())
      .patch(`/v1/events/${event.body.id}/attendance`)
      .set(clubHeaders(slug, token))
      .send({
        memberId: member.body.id,
        status: "present",
        clientTimestamp: new Date().toISOString(),
      });
    expect(marked.status).toBe(200);
    expect(marked.body.status).toBe("present");
  });

  it("rejects marks after session lock and returns member history", async () => {
    const { slug, token } = await provisionAndLoginSuperAdmin(app, {
      name: "Attendance Lock Club",
      slug: "attendance-lock-club",
      superAdminPhone: "+962799999302",
      plan: "standard",
    });

    const team = await request(app.getHttpServer())
      .post("/v1/teams")
      .set(clubHeaders(slug, token))
      .send({ name: "Lock Team" });
    expect(team.status).toBe(201);

    const member = await request(app.getHttpServer())
      .post("/v1/members")
      .set(clubHeaders(slug, token))
      .send({
        name: "Lock Member",
        dob: "2001-05-05",
        contactPhone: "+962799999389",
        sport: "football",
        teamIds: [team.body.id],
      });
    expect(member.status).toBe(201);

    const event = await request(app.getHttpServer())
      .post("/v1/events")
      .set(clubHeaders(slug, token))
      .send({
        teamId: team.body.id,
        type: "training",
        title: "Old practice",
        startAt: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
        endAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
      });
    expect(event.status).toBe(201);

    const lockedMark = await request(app.getHttpServer())
      .patch(`/v1/events/${event.body.id}/attendance`)
      .set(clubHeaders(slug, token))
      .send({
        memberId: member.body.id,
        status: "present",
        clientTimestamp: new Date().toISOString(),
      });
    expect(lockedMark.status).toBe(403);
    expect(lockedMark.body.error.code).toBe("session_locked");

    const openEvent = await request(app.getHttpServer())
      .post("/v1/events")
      .set(clubHeaders(slug, token))
      .send({
        teamId: team.body.id,
        type: "training",
        title: "Open practice",
        startAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
        endAt: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
      });
    expect(openEvent.status).toBe(201);

    await request(app.getHttpServer())
      .patch(`/v1/events/${openEvent.body.id}/attendance`)
      .set(clubHeaders(slug, token))
      .send({
        memberId: member.body.id,
        status: "excused",
        clientTimestamp: new Date().toISOString(),
      });

    const history = await request(app.getHttpServer())
      .get(`/v1/members/${member.body.id}/attendance-history`)
      .set(clubHeaders(slug, token));
    expect(history.status).toBe(200);
    expect(history.body.history.length).toBeGreaterThanOrEqual(1);
    expect(history.body.history[0].status).toBe("excused");
  });
});
