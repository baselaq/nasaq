import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import type { INestApplication } from "@nestjs/common";
import { createTestApp } from "./create-test-app.js";

describe("GET /v1/health", () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it("returns ok status", async () => {
    const response = await request(app.getHttpServer()).get("/v1/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "ok" });
  });

  it("returns liveness probe", async () => {
    const response = await request(app.getHttpServer()).get("/v1/health/live");

    expect(response.status).toBe(200);
    expect(response.body.status).toBe("ok");
  });
});
