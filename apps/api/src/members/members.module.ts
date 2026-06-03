import { Module } from "@nestjs/common";
import { ActivityFeedModule } from "../activity-feed/activity-feed.module.js";
import { AuthModule } from "../auth/auth.module.js";
import { ClubsModule } from "../clubs/clubs.module.js";
import { TeamsModule } from "../teams/teams.module.js";
import { MembersController } from "./members.controller.js";
import { MembersImportService } from "./members-import.service.js";
import { MEMBERS_REPOSITORY } from "./repositories/members.repository.interface.js";
import { TypeOrmMembersRepository } from "./repositories/typeorm-members.repository.js";
import { MembersService } from "./members.service.js";

@Module({
  imports: [ActivityFeedModule, AuthModule, ClubsModule, TeamsModule],
  controllers: [MembersController],
  providers: [
    MembersService,
    MembersImportService,
    { provide: MEMBERS_REPOSITORY, useClass: TypeOrmMembersRepository },
  ],
  exports: [MembersService, MEMBERS_REPOSITORY],
})
export class MembersModule {}
