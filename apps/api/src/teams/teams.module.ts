import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ClubsModule } from "../clubs/clubs.module.js";
import { TeamEntity } from "./entities/team.entity.js";
import { TEAMS_REPOSITORY } from "./repositories/teams.repository.interface.js";
import { TypeOrmTeamsRepository } from "./repositories/typeorm-teams.repository.js";
import { TeamsController } from "./teams.controller.js";
import { TeamsService } from "./teams.service.js";

@Module({
  imports: [TypeOrmModule.forFeature([TeamEntity]), ClubsModule],
  controllers: [TeamsController],
  providers: [
    TeamsService,
    { provide: TEAMS_REPOSITORY, useClass: TypeOrmTeamsRepository },
  ],
  exports: [TeamsService, TEAMS_REPOSITORY],
})
export class TeamsModule {}
