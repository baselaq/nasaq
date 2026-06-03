import { ApiTags } from "@nestjs/swagger";
import {
  Controller,
  Get,
  Inject,
  ServiceUnavailableException,
} from "@nestjs/common";
import {
  HealthCheck,
  HealthCheckService,
  MemoryHealthIndicator,
  TypeOrmHealthIndicator,
} from "@nestjs/terminus";
import { Public } from "../shared/decorators/public.decorator.js";
import { ShutdownService } from "../shared/services/shutdown.service.js";

@ApiTags("health")
@Controller("health")
export class HealthController {
  constructor(
    @Inject(HealthCheckService) private readonly health: HealthCheckService,
    @Inject(MemoryHealthIndicator) private readonly memory: MemoryHealthIndicator,
    @Inject(TypeOrmHealthIndicator) private readonly database: TypeOrmHealthIndicator,
    @Inject(ShutdownService) private readonly shutdownService: ShutdownService,
  ) {}

  @Public()
  @Get()
  legacyHealth(): { status: string } {
    return { status: "ok" };
  }

  @Public()
  @Get("live")
  @HealthCheck()
  liveness() {
    return this.health.check([
      () => this.memory.checkHeap("memory_heap", 512 * 1024 * 1024),
    ]);
  }

  @Public()
  @Get("ready")
  @HealthCheck()
  readiness() {
    if (this.shutdownService.isShuttingDown()) {
      throw new ServiceUnavailableException({
        code: "shutting_down",
        message: "Service is shutting down",
      });
    }

    return this.health.check([() => this.database.pingCheck("database")]);
  }
}
