import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ClubsModule } from "../clubs/clubs.module.js";
import { UpgradeRequestEntity } from "./entities/upgrade-request.entity.js";
import { UpgradeRequestsController } from "./upgrade-requests.controller.js";
import { UpgradeRequestsService } from "./upgrade-requests.service.js";

@Module({
  imports: [
    TypeOrmModule.forFeature([UpgradeRequestEntity]),
    ClubsModule,
  ],
  controllers: [UpgradeRequestsController],
  providers: [UpgradeRequestsService],
  exports: [UpgradeRequestsService],
})
export class UpgradeRequestsModule {}
