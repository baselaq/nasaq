import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import type { INestApplication } from "@nestjs/common";
import { createTestApp } from "./create-test-app.js";
import { clubHeaders, provisionAndLoginSuperAdmin } from "./provision-club.js";

describe("Recurring event series", () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it("materializes weekly instances and supports edit/delete scopes", async () => {
    const { slug, token } = await provisionAndLoginSuperAdmin(app, {
      name: "Series Club",
      slug: "series-club",
      superAdminPhone: "+962799999401",
      plan: "standard",
    });

    const seriesStart = new Date("2026-06-02T16:00:00.000Z");
    const seriesEnd = new Date("2026-06-02T17:30:00.000Z");

    const created = await request(app.getHttpServer())
      .post("/v1/events/series")
      .set(clubHeaders(slug, token))
      .send({
        type: "training",
        title: "Tuesday practice",
        seriesStart: seriesStart.toISOString(),
        seriesEnd: seriesEnd.toISOString(),
        weekCount: 3,
      });
    expect(created.status).toBe(201);
    expect(created.body).toHaveLength(3);

    const seriesId = created.body[0].seriesId;
    expect(seriesId).toBeTruthy();
    expect(new Set(created.body.map((row: { seriesId: string }) => row.seriesId)).size).toBe(1);

    const firstId = created.body[0].id;
    const secondId = created.body[1].id;

    const editOne = await request(app.getHttpServer())
      .patch(`/v1/events/${firstId}?scope=one`)
      .set(clubHeaders(slug, token))
      .send({ title: "Tuesday practice (week 1)" });
    expect(editOne.status).toBe(200);
    expect(editOne.body).toHaveLength(1);
    expect(editOne.body[0].title).toBe("Tuesday practice (week 1)");

    const editFuture = await request(app.getHttpServer())
      .patch(`/v1/events/${secondId}?scope=future`)
      .set(clubHeaders(slug, token))
      .send({ title: "Tuesday practice (updated)" });
    expect(editFuture.status).toBe(200);
    expect(editFuture.body.length).toBe(2);

    const list = await request(app.getHttpServer())
      .get("/v1/events")
      .set(clubHeaders(slug, token));
    expect(list.status).toBe(200);
    const titles = list.body.map((row: { title: string }) => row.title);
    expect(titles.filter((title: string) => title.includes("week 1"))).toHaveLength(1);
    expect(titles.filter((title: string) => title.includes("updated"))).toHaveLength(2);

    const deleteFuture = await request(app.getHttpServer())
      .delete(`/v1/events/${secondId}?scope=future`)
      .set(clubHeaders(slug, token));
    expect(deleteFuture.status).toBe(200);
    expect(deleteFuture.body.deletedCount).toBe(2);

    const remaining = await request(app.getHttpServer())
      .get("/v1/events")
      .set(clubHeaders(slug, token));
    expect(remaining.body).toHaveLength(1);
    expect(remaining.body[0].id).toBe(firstId);
  });
});
