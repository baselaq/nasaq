import { describe, expect, it } from "vitest";
import { createApp } from "../src/app";

describe("GET /v1/health", () => {
  it("returns ok status", async () => {
    const app = createApp();

    const response = await app.inject({
      method: "GET",
      url: "/v1/health",
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ status: "ok" });
  });
});
