import { Global, Module } from "@nestjs/common";
import { TenantConnectionService } from "./tenant-connection.service.js";

@Global()
@Module({
  providers: [TenantConnectionService],
  exports: [TenantConnectionService],
})
export class TenantModule {}
