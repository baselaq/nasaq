import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import type { INestApplication } from "@nestjs/common";
import { SMS_PROVIDER } from "../src/auth/providers/sms-provider.interface.js";
import type { MockSmsProvider } from "../src/auth/providers/mock-sms.provider.js";
import { createTestApp } from "./create-test-app.js";
import { loginOwner, provisionAndLoginSuperAdmin } from "./provision-club.js";

describe("Waitlist API", () => {
  let app: INestApplication;
  let opsToken: string;

  beforeAll(async () => {
    app = await createTestApp();
    opsToken = await loginOwner(app);
  });

  afterAll(async () => {
    await app.close();
  });

  it("creates a pending waitlist entry publicly", async () => {
    const response = await request(app.getHttpServer())
      .post("/v1/platform/waitlist")
      .send({
        name: "Ahmad Ali",
        phone: "+962799999100",
        clubName: "Waitlist FC",
      });

    expect(response.status).toBe(201);
    expect(response.body.status).toBe("pending");
    expect(response.body.name).toBe("Ahmad Ali");
  });

  it("approves waitlist entry and sends invite SMS", async () => {
    const created = await request(app.getHttpServer())
      .post("/v1/platform/waitlist")
      .send({
        name: "Sara Noor",
        phone: "+962799999101",
        clubName: "Approved FC",
      });

    const sms = app.get<MockSmsProvider>(SMS_PROVIDER);

    const approved = await request(app.getHttpServer())
      .post(`/v1/ops/waitlist/${created.body.id}/approve`)
      .set("Authorization", `Bearer ${opsToken}`);

    expect(approved.status).toBe(201);
    expect(approved.body.status).toBe("approved");
    expect(sms.lastPhone).toBe("+962799999101");
    expect(sms.lastMessage).toContain("Approved FC");
  });
});

describe("Upgrade requests API", () => {
  let app: INestApplication;
  let opsToken: string;

  beforeAll(async () => {
    app = await createTestApp();
    opsToken = await loginOwner(app);
  });

  afterAll(async () => {
    await app.close();
  });

  it("creates and approves an upgrade request", async () => {
    const { slug, token } = await provisionAndLoginSuperAdmin(app, {
      name: "Upgrade Club",
      slug: "upgrade-club",
      superAdminPhone: "+962799999102",
    });

    const created = await request(app.getHttpServer())
      .post("/v1/upgrade-requests")
      .set("Authorization", `Bearer ${token}`)
      .set("X-Club-Slug", slug);

    expect(created.status).toBe(201);
    expect(created.body.status).toBe("pending");

    const duplicate = await request(app.getHttpServer())
      .post("/v1/upgrade-requests")
      .set("Authorization", `Bearer ${token}`)
      .set("X-Club-Slug", slug);

    expect(duplicate.status).toBe(409);

    const approved = await request(app.getHttpServer())
      .post(`/v1/ops/upgrade-requests/${created.body.id}/approve`)
      .set("Authorization", `Bearer ${opsToken}`);

    expect(approved.status).toBe(201);
    expect(approved.body.status).toBe("approved");

    const club = await request(app.getHttpServer())
      .get(`/v1/ops/clubs/${created.body.clubId}`)
      .set("Authorization", `Bearer ${opsToken}`);

    expect(club.body.plan).toBe("standard");
  });
});
