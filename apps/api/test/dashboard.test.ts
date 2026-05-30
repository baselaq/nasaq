import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import type { INestApplication } from "@nestjs/common";
import { MockSmsProvider } from "../src/auth/providers/mock-sms.provider.js";
import { SMS_PROVIDER } from "../src/auth/providers/sms-provider.interface.js";
import { createTestApp } from "./create-test-app.js";

describe("Dashboard API", () => {
  let app: INestApplication;
  let smsProvider: MockSmsProvider;

  beforeAll(async () => {
    app = await createTestApp();
    smsProvider = app.get<MockSmsProvider>(SMS_PROVIDER);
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

  it("returns stat placeholders and checklist with auto-complete for teams", async () => {
    const token = await adminToken("+962799999020");

    const before = await request(app.getHttpServer())
      .get("/v1/dashboard")
      .set("Authorization", `Bearer ${token}`);

    expect(before.status).toBe(200);
    expect(before.body.stats).toEqual({
      membersCount: 0,
      upcomingEventsCount: 0,
      outstandingFeesCount: 0,
    });

    const createTeamItem = before.body.checklist.find(
      (item: { id: string }) => item.id === "create-first-team",
    );
    expect(createTeamItem.completed).toBe(false);

    await request(app.getHttpServer())
      .post("/v1/teams")
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "Seniors" });

    const after = await request(app.getHttpServer())
      .get("/v1/dashboard")
      .set("Authorization", `Bearer ${token}`);

    const teamItem = after.body.checklist.find(
      (item: { id: string }) => item.id === "create-first-team",
    );
    expect(teamItem.completed).toBe(true);
  });

  it("persists dismissed checklist items", async () => {
    const token = await adminToken("+962799999021");

    const dismiss = await request(app.getHttpServer())
      .patch("/v1/dashboard/checklist")
      .set("Authorization", `Bearer ${token}`)
      .send({ itemId: "import-members" });

    expect(dismiss.status).toBe(200);

    const item = dismiss.body.checklist.find(
      (row: { id: string }) => row.id === "import-members",
    );
    expect(item.dismissed).toBe(true);

    const reload = await request(app.getHttpServer())
      .get("/v1/dashboard")
      .set("Authorization", `Bearer ${token}`);

    const persisted = reload.body.checklist.find(
      (row: { id: string }) => row.id === "import-members",
    );
    expect(persisted.dismissed).toBe(true);
  });
});
