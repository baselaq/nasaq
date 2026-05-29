import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import type { INestApplication } from "@nestjs/common";
import { createTestApp } from "./create-test-app.js";
import { TestErrorsController } from "./test-errors.controller.js";

describe("API error contract", () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp({ controllers: [TestErrorsController] });
  });

  afterAll(async () => {
    await app.close();
  });

  it("returns validation_failed for invalid body", async () => {
    const response = await request(app.getHttpServer())
      .post("/v1/test-errors/validate")
      .send({ name: "a" });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("validation_failed");
    expect(response.body.error.metadata?.fields).toBeDefined();
  });

  it("returns not_found shape", async () => {
    const response = await request(app.getHttpServer()).get(
      "/v1/test-errors/not-found",
    );

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      error: {
        code: "not_found",
        message: "Resource not found",
      },
    });
  });

  it("returns domain exception with metadata", async () => {
    const response = await request(app.getHttpServer()).get(
      "/v1/test-errors/domain",
    );

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("tier_limit_reached");
    expect(response.body.error.metadata).toEqual({ upgradeCta: true });
  });

  it("returns internal_server_error without stack trace", async () => {
    const response = await request(app.getHttpServer()).get(
      "/v1/test-errors/unknown",
    );

    expect(response.status).toBe(500);
    expect(response.body.error.code).toBe("internal_server_error");
    expect(JSON.stringify(response.body)).not.toContain("unexpected");
  });
});
