import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ClubsModule } from "../clubs/clubs.module.js";
import { UserEntity } from "../users/entities/user.entity.js";
import { OpsController, PlatformController } from "./ops.controller.js";

@Module({
  imports: [ClubsModule, TypeOrmModule.forFeature([UserEntity])],
  controllers: [OpsController, PlatformController],
})
export class OpsModule {}