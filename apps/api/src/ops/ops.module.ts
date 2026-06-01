import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ClubsModule } from "../clubs/clubs.module.js";
import { MembersModule } from "../members/members.module.js";
import { UpgradeRequestsModule } from "../upgrade-requests/upgrade-requests.module.js";
import { WaitlistModule } from "../waitlist/waitlist.module.js";
import { FeeBillingModule } from "../fee-billing/fee-billing.module.js";
import { UserEntity } from "../users/entities/user.entity.js";
import { OpsController, PlatformController } from "./ops.controller.js";

@Module({
  imports: [
    ClubsModule,
    MembersModule,
    WaitlistModule,
    UpgradeRequestsModule,
    FeeBillingModule,
    TypeOrmModule.forFeature([UserEntity]),
  ],
  controllers: [OpsController, PlatformController],
})
export class OpsModule {}