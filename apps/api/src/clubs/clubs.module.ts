import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AuthModule } from "../auth/auth.module.js";
import { ClubsController } from "./clubs.controller.js";
import { ClubsService } from "./clubs.service.js";
import { ClubMembershipEntity } from "./entities/club-membership.entity.js";
import { ClubEntity } from "./entities/club.entity.js";
import { CLUBS_REPOSITORY } from "./repositories/clubs.repository.interface.js";
import { TypeOrmClubsRepository } from "./repositories/typeorm-clubs.repository.js";

@Module({
  imports: [
    TypeOrmModule.forFeature([ClubEntity, ClubMembershipEntity]),
    AuthModule,
  ],
  controllers: [ClubsController],
  providers: [
    ClubsService,
    { provide: CLUBS_REPOSITORY, useClass: TypeOrmClubsRepository },
  ],
  exports: [ClubsService, CLUBS_REPOSITORY],
})
export class ClubsModule {}
