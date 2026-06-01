import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { WorkerModule } from "./worker.module.js";
import { ProvisioningService } from "./provisioning.service.js";

async function runWorker(): Promise<void> {
  const app = await NestFactory.createApplicationContext(WorkerModule, {
    bufferLogs: true,
  });

  const provisioning = app.get(ProvisioningService);
  const processed = await provisioning.processNextJobs(10);

  await app.close();
  console.info(`Processed ${processed} provisioning job(s)`);
}

runWorker().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
