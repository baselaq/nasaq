import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import type { INestApplication } from "@nestjs/common";
import { SMS_PROVIDER } from "../src/auth/providers/sms-provider.interface.js";
import type { MockSmsProvider } from "../src/auth/providers/mock-sms.provider.js";
import { PaymentReminderService } from "../src/fee-billing/payment-reminder.service.js";
import { createTestApp } from "./create-test-app.js";
import { clubHeaders, provisionAndLoginSuperAdmin } from "./provision-club.js";

describe("Payment reminder scheduler", () => {
  let app: INestApplication;
  let reminderService: PaymentReminderService;
  let smsProvider: MockSmsProvider;

  beforeAll(async () => {
    app = await createTestApp();
    reminderService = app.get(PaymentReminderService);
    smsProvider = app.get(SMS_PROVIDER);
  });

  afterAll(async () => {
    await app.close();
  });

  it("sends idempotent Arabic reminders with payment link on due date", async () => {
    const { slug, token } = await provisionAndLoginSuperAdmin(app, {
      name: "Reminder Club",
      slug: "reminder-club",
      superAdminPhone: "+962799999501",
      cliqAlias: "reminder-cliq",
      plan: "standard",
    });

    const team = await request(app.getHttpServer())
      .post("/v1/teams")
      .set(clubHeaders(slug, token))
      .send({ name: "Reminder Team" });
    expect(team.status).toBe(201);

    const member = await request(app.getHttpServer())
      .post("/v1/members")
      .set(clubHeaders(slug, token))
      .send({
        name: "Reminder Member",
        dob: "2000-01-01",
        contactPhone: "+962799999588",
        sport: "football",
        teamIds: [team.body.id],
      });
    expect(member.status).toBe(201);

    const feeType = await request(app.getHttpServer())
      .post("/v1/fee-types")
      .set(clubHeaders(slug, token))
      .send({ name: "Monthly", defaultAmountJod: 20 });
    expect(feeType.status).toBe(201);

    const dueDate = "2026-06-15";
    const invoice = await request(app.getHttpServer())
      .post("/v1/invoices")
      .set(clubHeaders(slug, token))
      .send({
        feeTypeId: feeType.body.id,
        memberId: member.body.id,
        dueDate,
      });
    expect(invoice.status).toBe(201);

    const now = new Date(`${dueDate}T12:00:00.000Z`);
    const firstRun = await reminderService.processDueReminders(now);
    expect(firstRun.sent).toBeGreaterThanOrEqual(1);
    expect(smsProvider.lastMessage).toContain("تذكير دفع");
    expect(smsProvider.lastMessage).toContain("/pay/");

    const secondRun = await reminderService.processDueReminders(now);
    expect(secondRun.sent).toBe(0);
  });
});
