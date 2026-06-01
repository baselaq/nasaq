import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ClubEntity } from "../clubs/entities/club.entity.js";
import { TenantModule } from "../database/tenant.module.js";
import { ProvisioningJobEntity } from "./entities/provisioning-job.entity.js";
import { ProvisioningService } from "./provisioning.service.js";

@Module({
  imports: [
    TypeOrmModule.forFeature([ClubEntity, ProvisioningJobEntity]),
    TenantModule,
  ],
  providers: [ProvisioningService],
  exports: [ProvisioningService],
})
export class ProvisioningModule {}
