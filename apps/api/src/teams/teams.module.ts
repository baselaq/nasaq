import { Module } from "@nestjs/common";
import { ClubsModule } from "../clubs/clubs.module.js";
import { RbacModule } from "../rbac/rbac.module.js";
import { MeTeamsController } from "./me-teams.controller.js";
import { TeamsController } from "./teams.controller.js";
import { TEAMS_REPOSITORY } from "./repositories/teams.repository.interface.js";
import { TypeOrmTeamsRepository } from "./repositories/typeorm-teams.repository.js";
import { TeamsService } from "./teams.service.js";

@Module({
  imports: [ClubsModule, RbacModule],
  controllers: [TeamsController, MeTeamsController],
  providers: [
    TeamsService,
    { provide: TEAMS_REPOSITORY, useClass: TypeOrmTeamsRepository },
  ],
  exports: [TeamsService, TEAMS_REPOSITORY],
})
export class TeamsModule {}
