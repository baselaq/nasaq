import Fastify from "fastify";

export function createApp() {
  const app = Fastify();

  app.get("/v1/health", async () => {
    return { status: "ok" };
  });

  return app;
}
