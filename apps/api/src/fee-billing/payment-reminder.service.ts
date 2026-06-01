import { Inject, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { featureEnabled, isInvoicePayable, resolveNotificationPhone } from "@nasaq/domain";
import { Repository } from "typeorm";
import { SMS_PROVIDER, type SmsProvider } from "../auth/providers/sms-provider.interface.js";
import { ClubsService } from "../clubs/clubs.service.js";
import { TenantScopeService } from "../clubs/tenant-scope.service.js";
import { TenantConnectionService } from "../database/tenant-connection.service.js";
import { MembersService } from "../members/members.service.js";
import { SmsLogEntity, type ReminderType } from "../sms/entities/sms-log.entity.js";
import { InvoiceEntity } from "./entities/invoice.entity.js";
import { FeeBillingService } from "./fee-billing.service.js";

type ReminderRule = {
  type: ReminderType;
  matches: (dueDate: string, now: Date) => boolean;
};

const REMINDER_RULES: ReminderRule[] = [
  {
    type: "t_minus_7",
    matches: (dueDate, now) => {
      const due = new Date(`${dueDate}T00:00:00Z`);
      const target = new Date(due);
      target.setUTCDate(target.getUTCDate() - 7);
      return isSameUtcDay(target, now);
    },
  },
  {
    type: "due",
    matches: (dueDate, now) => isSameUtcDay(new Date(`${dueDate}T00:00:00Z`), now),
  },
  {
    type: "t_plus_3",
    matches: (dueDate, now) => {
      const due = new Date(`${dueDate}T00:00:00Z`);
      const target = new Date(due);
      target.setUTCDate(target.getUTCDate() + 3);
      return isSameUtcDay(target, now);
    },
  },
];

function isSameUtcDay(left: Date, right: Date): boolean {
  return (
    left.getUTCFullYear() === right.getUTCFullYear() &&
    left.getUTCMonth() === right.getUTCMonth() &&
    left.getUTCDate() === right.getUTCDate()
  );
}

@Injectable()
export class PaymentReminderService {
  constructor(
    @Inject(ClubsService) private readonly clubsService: ClubsService,
    @Inject(TenantScopeService)
    private readonly tenantScopeService: TenantScopeService,
    @Inject(TenantConnectionService)
    private readonly tenantConnections: TenantConnectionService,
    @Inject(MembersService) private readonly membersService: MembersService,
    @Inject(FeeBillingService) private readonly feeBillingService: FeeBillingService,
    @Inject(SMS_PROVIDER) private readonly smsProvider: SmsProvider,
    @InjectRepository(SmsLogEntity)
    private readonly smsLogRepository: Repository<SmsLogEntity>,
  ) {}

  async processDueReminders(now = new Date()): Promise<{ sent: number }> {
    const summaries = await this.clubsService.listSummaries(undefined, [
      "active",
    ]);
    const activeClubs = [];
    for (const summary of summaries) {
      const club = await this.clubsService.findById(summary.id);
      if (club?.databaseName) {
        activeClubs.push(club);
      }
    }
    let sent = 0;

    for (const club of activeClubs) {
      if (
        !featureEnabled(
          { plan: club.plan, memberCount: 0, teamCount: 0 },
          "fees",
        )
      ) {
        continue;
      }

      const scope = await this.tenantScopeService.resolve(club.id);
      const repo = await this.tenantConnections.getRepository(
        scope.databaseName,
        InvoiceEntity,
      );
      const invoices = await repo.find({ where: { clubId: scope.clubId } });

      for (const invoice of invoices) {
        if (!isInvoicePayable(invoice.status)) {
          continue;
        }

        for (const rule of REMINDER_RULES) {
          if (!rule.matches(invoice.dueDate, now)) {
            continue;
          }

          const alreadySent = await this.smsLogRepository.exist({
            where: { invoiceId: invoice.id, reminderType: rule.type },
          });
          if (alreadySent) {
            continue;
          }

          const member = await this.membersService.getById(
            club.id,
            invoice.memberId,
          );
          const phone = resolveNotificationPhone({
            dob: member.dob,
            contactPhone: member.contactPhone,
            guardianPhone: member.guardianPhone,
          });
          const link = await this.feeBillingService.createPaymentLink(
            club.id,
            invoice.id,
          );
          const message = `تذكير دفع: ${invoice.referenceCode} — ${invoice.amountJod} د.أ. ادفع عبر: ${link.urlPath}`;

          if (this.smsProvider.sendPaymentReminder) {
            await this.smsProvider.sendPaymentReminder(
              phone,
              message,
              invoice.id,
              rule.type,
            );
          } else {
            await this.smsProvider.sendMessage(phone, message);
          }

          await this.smsLogRepository.save({
            clubId: club.id,
            invoiceId: invoice.id,
            reminderType: rule.type,
          });
          sent += 1;
        }
      }
    }

    return { sent };
  }
}
