import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ActivityFeedModule } from "../activity-feed/activity-feed.module.js";
import { ClubsModule } from "../clubs/clubs.module.js";
import { ClubMembershipEntity } from "../clubs/entities/club-membership.entity.js";
import { MembersModule } from "../members/members.module.js";
import { TeamsModule } from "../teams/teams.module.js";
import { TenantModule } from "../database/tenant.module.js";
import { DashboardController } from "./dashboard.controller.js";
import { DashboardStatsService } from "./dashboard-stats.service.js";
import { DashboardService } from "./dashboard.service.js";

@Module({
  imports: [
    ActivityFeedModule,
    ClubsModule,
    TeamsModule,
    MembersModule,
    TenantModule,
    TypeOrmModule.forFeature([ClubMembershipEntity]),
  ],
  controllers: [DashboardController],
  providers: [DashboardService, DashboardStatsService],
})
export class DashboardModule {}
