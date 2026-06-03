import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import type { INestApplication } from "@nestjs/common";
import { createTestApp } from "./create-test-app.js";
import { clubHeaders, provisionAndLoginSuperAdmin } from "./provision-club.js";

describe("Dashboard API", () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it("returns stat placeholders and checklist with auto-complete for teams", async () => {
    const { slug, token } = await provisionAndLoginSuperAdmin(app, {
      name: "Dashboard Club",
      slug: "dashboard-club",
      superAdminPhone: "+962799999040",
    });

    const before = await request(app.getHttpServer())
      .get("/v1/dashboard")
      .set(clubHeaders(slug, token));

    expect(before.status).toBe(200);
    expect(before.body.stats.membersCount).toBe(0);

    await request(app.getHttpServer())
      .post("/v1/teams")
      .set(clubHeaders(slug, token))
      .send({ name: "Seniors" });

    const after = await request(app.getHttpServer())
      .get("/v1/dashboard")
      .set(clubHeaders(slug, token));

    const teamItem = after.body.checklist.find(
      (item: { id: string }) => item.id === "create-first-team",
    );
    expect(teamItem.completed).toBe(true);
  });

  it("persists dismissed checklist items", async () => {
    const { slug, token } = await provisionAndLoginSuperAdmin(app, {
      name: "Checklist Club",
      slug: "checklist-club",
      superAdminPhone: "+962799999041",
    });

    const dismiss = await request(app.getHttpServer())
      .patch("/v1/dashboard/checklist")
      .set(clubHeaders(slug, token))
      .send({ itemId: "import-members" });

    expect(dismiss.status).toBe(200);

    const item = dismiss.body.checklist.find(
      (row: { id: string }) => row.id === "import-members",
    );
    expect(item.dismissed).toBe(true);
  });

  it("returns activity feed and quick actions after member creation", async () => {
    const { slug, token } = await provisionAndLoginSuperAdmin(app, {
      name: "Feed Club",
      slug: "feed-club",
      superAdminPhone: "+962799999042",
    });

    const team = await request(app.getHttpServer())
      .post("/v1/teams")
      .set(clubHeaders(slug, token))
      .send({ name: "Feed Team" });
    expect(team.status).toBe(201);

    await request(app.getHttpServer())
      .post("/v1/members")
      .set(clubHeaders(slug, token))
      .send({
        name: "Feed Member",
        dob: "2002-02-02",
        contactPhone: "+962799999043",
        sport: "football",
        teamIds: [team.body.id],
      });

    const dashboard = await request(app.getHttpServer())
      .get("/v1/dashboard")
      .set(clubHeaders(slug, token));

    expect(dashboard.status).toBe(200);
    expect(dashboard.body.stats.membersCount).toBe(1);
    expect(dashboard.body.quickActions.length).toBeGreaterThan(0);
    expect(dashboard.body.activityFeed.length).toBeGreaterThan(0);
    expect(dashboard.body.activityFeed[0].summary).toContain("Feed Member");
  });
});
