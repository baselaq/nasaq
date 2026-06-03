import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ActivityFeedModule } from "../activity-feed/activity-feed.module.js";
import { AuthModule } from "../auth/auth.module.js";
import { ClubsModule } from "../clubs/clubs.module.js";
import { MembersModule } from "../members/members.module.js";
import { SmsLogEntity } from "../sms/entities/sms-log.entity.js";
import { FeeBillingActivityListener } from "./fee-billing.listener.js";
import { FeeTypesController } from "./fee-types.controller.js";
import { InvoicesController } from "./invoices.controller.js";
import { PaymentPublicController } from "./payment-public.controller.js";
import { FeeBillingService } from "./fee-billing.service.js";
import { PaymentReminderService } from "./payment-reminder.service.js";
import { FEE_BILLING_REPOSITORY } from "./repositories/fee-billing.repository.interface.js";
import { TypeOrmFeeBillingRepository } from "./repositories/typeorm-fee-billing.repository.js";

@Module({
  imports: [
    ActivityFeedModule,
    ClubsModule,
    MembersModule,
    AuthModule,
    TypeOrmModule.forFeature([SmsLogEntity]),
  ],
  controllers: [FeeTypesController, InvoicesController, PaymentPublicController],
  providers: [
    FeeBillingService,
    PaymentReminderService,
    FeeBillingActivityListener,
    { provide: FEE_BILLING_REPOSITORY, useClass: TypeOrmFeeBillingRepository },
  ],
  exports: [FeeBillingService, PaymentReminderService],
})
export class FeeBillingModule {}
