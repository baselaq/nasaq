import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ClubsModule } from "../clubs/clubs.module.js";
import { ClubMembershipEntity } from "../clubs/entities/club-membership.entity.js";
import { MembersModule } from "../members/members.module.js";
import { TeamsModule } from "../teams/teams.module.js";
import { DashboardController } from "./dashboard.controller.js";
import { DashboardService } from "./dashboard.service.js";

@Module({
  imports: [
    ClubsModule,
    TeamsModule,
    MembersModule,
    TypeOrmModule.forFeature([ClubMembershipEntity]),
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
