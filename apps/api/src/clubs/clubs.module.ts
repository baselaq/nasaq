import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ProvisioningModule } from "../provisioning/provisioning.module.js";
import { UsersModule } from "../users/users.module.js";
import { ClubMembershipService } from "./club-membership.service.js";
import { ClubsService } from "./clubs.service.js";
import { ClubMembershipEntity } from "./entities/club-membership.entity.js";
import { ClubEntity } from "./entities/club.entity.js";
import { CLUBS_REPOSITORY } from "./repositories/clubs.repository.interface.js";
import { TypeOrmClubsRepository } from "./repositories/typeorm-clubs.repository.js";
import { TenantScopeService } from "./tenant-scope.service.js";
import { FeatureGatingService } from "../shared/services/feature-gating.service.js";

@Module({
  imports: [
    TypeOrmModule.forFeature([ClubEntity, ClubMembershipEntity]),
    UsersModule,
    ProvisioningModule,
  ],
  providers: [
    ClubsService,
    ClubMembershipService,
    TenantScopeService,
    FeatureGatingService,
    { provide: CLUBS_REPOSITORY, useClass: TypeOrmClubsRepository },
  ],
  exports: [
    ClubsService,
    CLUBS_REPOSITORY,
    TenantScopeService,
    FeatureGatingService,
  ],
})
export class ClubsModule {}
