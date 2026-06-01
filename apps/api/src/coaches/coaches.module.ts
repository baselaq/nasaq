import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ClubsModule } from "../clubs/clubs.module.js";
import { TeamsModule } from "../teams/teams.module.js";
import { UsersModule } from "../users/users.module.js";
import { ClubMembershipEntity } from "../clubs/entities/club-membership.entity.js";
import { UserEntity } from "../users/entities/user.entity.js";
import { CoachesController } from "./coaches.controller.js";
import { CoachesService } from "./coaches.service.js";
import { CoachTeamAssignmentEntity } from "./entities/coach-team-assignment.entity.js";

@Module({
  imports: [
    ClubsModule,
    TeamsModule,
    UsersModule,
    TypeOrmModule.forFeature([
      CoachTeamAssignmentEntity,
      ClubMembershipEntity,
      UserEntity,
    ]),
  ],
  controllers: [CoachesController],
  providers: [CoachesService],
  exports: [CoachesService],
})
export class CoachesModule {}
