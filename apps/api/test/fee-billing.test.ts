import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import type { INestApplication } from "@nestjs/common";
import { createTestApp } from "./create-test-app.js";
import { clubHeaders, provisionAndLoginSuperAdmin } from "./provision-club.js";

describe("Fee billing API", () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it("blocks fee features on free tier", async () => {
    const { id, slug, token } = await provisionAndLoginSuperAdmin(app, {
      name: "Free Fees Club",
      slug: "free-fees-club",
      superAdminPhone: "+962799999201",
    });

    const response = await request(app.getHttpServer())
      .get("/v1/fee-types")
      .set(clubHeaders(slug, token));

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("feature_not_enabled");
    expect(response.body.error.metadata).toMatchObject({ upgradeCta: true });

    void id;
  });

  it("creates fee type, invoice, payment link, and confirms payment", async () => {
    const { slug, token } = await provisionAndLoginSuperAdmin(app, {
      name: "Standard Fees Club",
      slug: "standard-fees-club",
      superAdminPhone: "+962799999202",
      cliqAlias: "fees-cliq",
      plan: "standard",
    });

    const team = await request(app.getHttpServer())
      .post("/v1/teams")
      .set(clubHeaders(slug, token))
      .send({ name: "Fees Team" });
    expect(team.status).toBe(201);

    const member = await request(app.getHttpServer())
      .post("/v1/members")
      .set(clubHeaders(slug, token))
      .send({
        name: "Fee Member",
        dob: "2000-01-01",
        contactPhone: "+962799999299",
        sport: "football",
        teamIds: [team.body.id],
      });
    expect(member.status).toBe(201);

    const feeType = await request(app.getHttpServer())
      .post("/v1/fee-types")
      .set(clubHeaders(slug, token))
      .send({ name: "Monthly", defaultAmountJod: 25 });
    expect(feeType.status).toBe(201);

    const invoice = await request(app.getHttpServer())
      .post("/v1/invoices")
      .set(clubHeaders(slug, token))
      .send({
        feeTypeId: feeType.body.id,
        memberId: member.body.id,
        dueDate: "2026-06-15",
      });
    expect(invoice.status).toBe(201);
    expect(invoice.body.referenceCode).toMatch(/^NSQ-/);

    const link = await request(app.getHttpServer())
      .post(`/v1/invoices/${invoice.body.id}/payment-link`)
      .set(clubHeaders(slug, token));
    expect(link.status).toBe(201);
    expect(link.body.token).toBeTruthy();

    const verify = await request(app.getHttpServer())
      .post(`/v1/public/payment/${link.body.token}/verify`)
      .send({ phoneLast4: "9299" });
    expect(verify.status).toBe(201);
    expect(verify.body.cliqAlias).toBe("fees-cliq");

    const marked = await request(app.getHttpServer())
      .patch(`/v1/public/payment/${link.body.token}/mark-paid`);
    expect(marked.status).toBe(200);
    expect(marked.body.status).toBe("pending_confirmation");

    const pending = await request(app.getHttpServer())
      .get("/v1/invoices/pending")
      .set(clubHeaders(slug, token));
    expect(pending.status).toBe(200);
    expect(pending.body).toHaveLength(1);

    const confirmed = await request(app.getHttpServer())
      .post(`/v1/invoices/${invoice.body.id}/confirm`)
      .set(clubHeaders(slug, token));
    expect(confirmed.status).toBe(201);
    expect(confirmed.body.status).toBe("paid");
  });
});
