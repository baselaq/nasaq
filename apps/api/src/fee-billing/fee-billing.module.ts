import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AuthModule } from "../auth/auth.module.js";
import { ClubsModule } from "../clubs/clubs.module.js";
import { MembersModule } from "../members/members.module.js";
import { PushModule } from "../push/push.module.js";
import { SmsLogEntity } from "../sms/entities/sms-log.entity.js";
import { FeeTypesController } from "./fee-types.controller.js";
import { InvoicesController } from "./invoices.controller.js";
import { PaymentPublicController } from "./payment-public.controller.js";
import { FeeBillingService } from "./fee-billing.service.js";
import { PaymentReminderService } from "./payment-reminder.service.js";

@Module({
  imports: [
    ClubsModule,
    MembersModule,
    AuthModule,
    PushModule,
    TypeOrmModule.forFeature([SmsLogEntity]),
  ],
  controllers: [FeeTypesController, InvoicesController, PaymentPublicController],
  providers: [FeeBillingService, PaymentReminderService],
  exports: [FeeBillingService, PaymentReminderService],
})
export class FeeBillingModule {}
