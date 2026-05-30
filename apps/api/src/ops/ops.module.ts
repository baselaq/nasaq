import { Module } from "@nestjs/common";
import { ClubsModule } from "../clubs/clubs.module.js";
import { OpsController } from "./ops.controller.js";

@Module({
  imports: [ClubsModule],
  controllers: [OpsController],
})
export class OpsModule {}
