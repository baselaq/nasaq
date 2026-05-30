import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ClubsModule } from "../clubs/clubs.module.js";
import { TeamEntity } from "../teams/entities/team.entity.js";
import { TeamsModule } from "../teams/teams.module.js";
import { MemberEntity } from "./entities/member.entity.js";
import { MEMBERS_REPOSITORY } from "./repositories/members.repository.interface.js";
import { TypeOrmMembersRepository } from "./repositories/typeorm-members.repository.js";
import { MembersController } from "./members.controller.js";
import { MembersService } from "./members.service.js";

@Module({
  imports: [
    TypeOrmModule.forFeature([MemberEntity, TeamEntity]),
    ClubsModule,
    TeamsModule,
  ],
  controllers: [MembersController],
  providers: [
    MembersService,
    { provide: MEMBERS_REPOSITORY, useClass: TypeOrmMembersRepository },
  ],
  exports: [MembersService, MEMBERS_REPOSITORY],
})
export class MembersModule {}
