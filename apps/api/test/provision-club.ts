import type { INestApplication } from "@nestjs/common";
import request from "supertest";
import { MockSmsProvider } from "../src/auth/providers/mock-sms.provider.js";
import { SMS_PROVIDER } from "../src/auth/providers/sms-provider.interface.js";

function assertStatus(status: number, expected: number, body: unknown): void {
  if (status !== expected) {
    throw new Error(
      `Expected HTTP ${expected}, received ${status}: ${JSON.stringify(body)}`,
    );
  }
}

export type ProvisionedClub = {
  id: string;
  slug: string;
  superAdminPhone: string;
};

export async function loginOwner(app: INestApplication): Promise<string> {
  const login = await request(app.getHttpServer())
    .post("/v1/owner/login")
    .send({ password: "nasaq-owner-1878" });

  return login.body.accessToken as string;
}

export async function provisionActiveClub(
  app: INestApplication,
  input: {
    name: string;
    slug?: string;
    superAdminPhone: string;
    primarySport?: string;
    city?: string;
    cliqAlias?: string;
    plan?: "free" | "standard";
  },
): Promise<ProvisionedClub> {
  const ownerToken = await loginOwner(app);

  const created = await request(app.getHttpServer())
    .post("/v1/ops/clubs")
    .set("Authorization", `Bearer ${ownerToken}`)
    .send({ name: input.name, slug: input.slug });

  assertStatus(created.status, 201, created.body);

  const clubId = created.body.id as string;
  const slug = created.body.slug as string;

  const superAdmin = await request(app.getHttpServer())
    .post(`/v1/ops/clubs/${clubId}/super-admin`)
    .set("Authorization", `Bearer ${ownerToken}`)
    .send({ phone: input.superAdminPhone });

  assertStatus(superAdmin.status, 201, superAdmin.body);

  const profile = await request(app.getHttpServer())
    .patch(`/v1/ops/clubs/${clubId}/profile`)
    .set("Authorization", `Bearer ${ownerToken}`)
    .send({
      primarySport: input.primarySport ?? "Football",
      city: input.city ?? "Amman",
      cliqAlias: input.cliqAlias ?? "jfa-cliq",
      plan: input.plan ?? "free",
    });

  assertStatus(profile.status, 200, profile.body);

  const live = await request(app.getHttpServer())
    .post(`/v1/ops/clubs/${clubId}/go-live`)
    .set("Authorization", `Bearer ${ownerToken}`);

  assertStatus(live.status, 201, live.body);

  return {
    id: clubId,
    slug,
    superAdminPhone: input.superAdminPhone,
  };
}

export async function loginClubStaff(
  app: INestApplication,
  slug: string,
  phone: string,
): Promise<string> {
  const smsProvider = app.get<MockSmsProvider>(SMS_PROVIDER);

  await request(app.getHttpServer())
    .post("/v1/auth/otp/send")
    .set("X-Club-Slug", slug)
    .send({ phone });

  const verify = await request(app.getHttpServer())
    .post("/v1/auth/otp/verify")
    .set("X-Club-Slug", slug)
    .send({ phone, code: smsProvider.lastCode });

  assertStatus(verify.status, 200, verify.body);

  return verify.body.accessToken as string;
}

export function clubHeaders(slug: string, token: string) {
  return {
    Authorization: `Bearer ${token}`,
    "X-Club-Slug": slug,
  };
}

export async function upgradeClubToStandard(
  app: INestApplication,
  clubId: string,
): Promise<void> {
  const ownerToken = await loginOwner(app);
  const profile = await request(app.getHttpServer())
    .patch(`/v1/ops/clubs/${clubId}/profile`)
    .set("Authorization", `Bearer ${ownerToken}`)
    .send({ plan: "standard" });

  assertStatus(profile.status, 200, profile.body);
}

export async function provisionAndLoginSuperAdmin(
  app: INestApplication,
  input: {
    name: string;
    slug?: string;
    superAdminPhone: string;
    plan?: "free" | "standard";
    cliqAlias?: string;
  },
): Promise<ProvisionedClub & { token: string }> {
  const club = await provisionActiveClub(app, input);
  const token = await loginClubStaff(app, club.slug, input.superAdminPhone);

  return { ...club, token };
}
