import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import {
  isInvoicePayable,
  transitionInvoiceStatus,
} from "@nasaq/domain";
import { resolveNotificationPhone } from "@nasaq/domain";
import { ClubsService } from "../clubs/clubs.service.js";
import { TenantScopeService } from "../clubs/tenant-scope.service.js";
import { TenantConnectionService } from "../database/tenant-connection.service.js";
import { ActivityFeedService } from "../activity-feed/activity-feed.service.js";
import { PushService } from "../push/push.service.js";
import { MembersService } from "../members/members.service.js";
import { MagicLinkService } from "../shared/services/magic-link.service.js";
import { FeatureGatingService } from "../shared/services/feature-gating.service.js";
import { DomainException } from "../shared/exceptions/domain.exception.js";
import type { CreateInvoiceDto, BulkAssignInvoicesDto } from "./dto/create-invoice.dto.js";
import type { CreateFeeTypeDto } from "./dto/create-fee-type.dto.js";
import type { UpdateFeeTypeDto } from "./dto/update-fee-type.dto.js";
import { FeeTypeEntity } from "./entities/fee-type.entity.js";
import { InvoiceEntity } from "./entities/invoice.entity.js";
import { generateReferenceCode } from "./utils/reference-code.util.js";

@Injectable()
export class FeeBillingService {
  constructor(
    @Inject(TenantScopeService)
    private readonly tenantScopeService: TenantScopeService,
    @Inject(TenantConnectionService)
    private readonly tenantConnections: TenantConnectionService,
    @Inject(FeatureGatingService)
    private readonly featureGating: FeatureGatingService,
    @Inject(ClubsService) private readonly clubsService: ClubsService,
    @Inject(MembersService) private readonly membersService: MembersService,
    @Inject(MagicLinkService) private readonly magicLinkService: MagicLinkService,
    @Inject(ActivityFeedService)
    private readonly activityFeed: ActivityFeedService,
    @Inject(PushService) private readonly pushService: PushService,
  ) {}

  async listFeeTypes(clubId: string): Promise<FeeTypeEntity[]> {
    await this.featureGating.assertFeatureEnabled(clubId, "fees");
    const scope = await this.tenantScopeService.resolve(clubId);
    const repo = await this.tenantConnections.getRepository(
      scope.databaseName,
      FeeTypeEntity,
    );
    return repo.find({
      where: { clubId: scope.clubId },
      order: { name: "ASC" },
    });
  }

  async createFeeType(
    clubId: string,
    body: CreateFeeTypeDto,
  ): Promise<FeeTypeEntity> {
    await this.featureGating.assertFeatureEnabled(clubId, "fees");
    const scope = await this.tenantScopeService.resolve(clubId);
    const repo = await this.tenantConnections.getRepository(
      scope.databaseName,
      FeeTypeEntity,
    );

    try {
      return await repo.save({
        clubId: scope.clubId,
        name: body.name.trim(),
        defaultAmountJod: body.defaultAmountJod.toFixed(2),
      });
    } catch {
      throw new ConflictException({
        code: "fee_type_exists",
        message: "A fee type with this name already exists",
      });
    }
  }

  async updateFeeType(
    clubId: string,
    feeTypeId: string,
    body: UpdateFeeTypeDto,
  ): Promise<FeeTypeEntity> {
    await this.featureGating.assertFeatureEnabled(clubId, "fees");
    const scope = await this.tenantScopeService.resolve(clubId);
    const repo = await this.tenantConnections.getRepository(
      scope.databaseName,
      FeeTypeEntity,
    );
    const existing = await repo.findOne({
      where: { id: feeTypeId, clubId: scope.clubId },
    });

    if (!existing) {
      throw new NotFoundException({
        code: "fee_type_not_found",
        message: "Fee type not found",
      });
    }

    if (body.name !== undefined) {
      existing.name = body.name.trim();
    }
    if (body.defaultAmountJod !== undefined) {
      existing.defaultAmountJod = body.defaultAmountJod.toFixed(2);
    }

    return repo.save(existing);
  }

  async deleteFeeType(clubId: string, feeTypeId: string): Promise<void> {
    await this.featureGating.assertFeatureEnabled(clubId, "fees");
    const scope = await this.tenantScopeService.resolve(clubId);
    const repo = await this.tenantConnections.getRepository(
      scope.databaseName,
      FeeTypeEntity,
    );
    const result = await repo.delete({ id: feeTypeId, clubId: scope.clubId });
    if (!result.affected) {
      throw new NotFoundException({
        code: "fee_type_not_found",
        message: "Fee type not found",
      });
    }
  }

  async listInvoices(clubId: string): Promise<InvoiceEntity[]> {
    await this.featureGating.assertFeatureEnabled(clubId, "fees");
    const scope = await this.tenantScopeService.resolve(clubId);
    const repo = await this.tenantConnections.getRepository(
      scope.databaseName,
      InvoiceEntity,
    );
    await this.applyOverdueMarks(scope.databaseName, scope.clubId);
    return repo.find({
      where: { clubId: scope.clubId },
      order: { dueDate: "DESC" },
    });
  }

  async createInvoice(
    clubId: string,
    body: CreateInvoiceDto,
  ): Promise<InvoiceEntity> {
    await this.featureGating.assertFeatureEnabled(clubId, "fees");
    const scope = await this.tenantScopeService.resolve(clubId);
    const feeType = await this.findFeeTypeOrThrow(
      scope.databaseName,
      scope.clubId,
      body.feeTypeId,
    );
    await this.membersService.getById(clubId, body.memberId);

    const invoice = await this.saveInvoice(scope.databaseName, {
      clubId: scope.clubId,
      memberId: body.memberId,
      feeTypeId: feeType.id,
      amountJod: (body.amountJod ?? Number(feeType.defaultAmountJod)).toFixed(2),
      dueDate: body.dueDate,
    });

    await this.activityFeed.record(scope.clubId, "invoice_created", {
      invoiceId: invoice.id,
      memberId: invoice.memberId,
      referenceCode: invoice.referenceCode,
    });

    return invoice;
  }

  async bulkAssignInvoices(
    clubId: string,
    body: BulkAssignInvoicesDto,
  ): Promise<InvoiceEntity[]> {
    await this.featureGating.assertFeatureEnabled(clubId, "fees");
    const scope = await this.tenantScopeService.resolve(clubId);
    const feeType = await this.findFeeTypeOrThrow(
      scope.databaseName,
      scope.clubId,
      body.feeTypeId,
    );

    let memberIds = body.memberIds;
    if (!memberIds?.length) {
      const members = await this.membersService.listByClub(clubId, {
        teamId: body.teamId,
      });
      memberIds = members.map((member) => member.id);
    }

    const created: InvoiceEntity[] = [];
    for (const memberId of memberIds) {
      const invoice = await this.saveInvoice(scope.databaseName, {
        clubId: scope.clubId,
        memberId,
        feeTypeId: feeType.id,
        amountJod: (body.amountJod ?? Number(feeType.defaultAmountJod)).toFixed(2),
        dueDate: body.dueDate,
      });
      created.push(invoice);
    }

    if (created.length > 0) {
      await this.activityFeed.record(scope.clubId, "invoice_created", {
        count: created.length,
        feeTypeId: feeType.id,
      });
    }

    return created;
  }

  async createPaymentLink(
    clubId: string,
    invoiceId: string,
  ): Promise<{ token: string; urlPath: string }> {
    await this.featureGating.assertFeatureEnabled(clubId, "fees");
    const invoice = await this.findInvoiceOrThrow(clubId, invoiceId);

    if (!isInvoicePayable(invoice.status)) {
      throw new BadRequestException({
        code: "invoice_not_payable",
        message: "Invoice is not open for payment",
      });
    }

    const token = this.magicLinkService.sign(
      {
        purpose: "payment",
        clubId: invoice.clubId,
        invoiceId: invoice.id,
        memberId: invoice.memberId,
      },
      7 * 24 * 60 * 60,
    );

    return { token, urlPath: `/pay/${token}` };
  }

  async getPublicPayment(token: string) {
    const payload = this.magicLinkService.verify(token);
    if (payload.purpose !== "payment" || !payload.invoiceId) {
      throw new BadRequestException({
        code: "invalid_magic_link",
        message: "Invalid payment link",
      });
    }

    const invoice = await this.findInvoiceOrThrow(
      payload.clubId,
      payload.invoiceId,
    );
    const club = await this.clubsService.findById(payload.clubId);

    return {
      clubName: club?.name ?? "",
      referenceCode: invoice.referenceCode,
      amountJod: invoice.amountJod,
      status: invoice.status,
      requiresVerification: true,
    };
  }

  async verifyPublicPayment(token: string, phoneLast4: string) {
    const payload = this.magicLinkService.verify(token);
    if (payload.purpose !== "payment" || !payload.invoiceId || !payload.memberId) {
      throw new BadRequestException({
        code: "invalid_magic_link",
        message: "Invalid payment link",
      });
    }

    const member = await this.membersService.getById(
      payload.clubId,
      payload.memberId,
    );
    const phone = resolveNotificationPhone({
      dob: member.dob,
      contactPhone: member.contactPhone,
      guardianPhone: member.guardianPhone,
    });

    if (!phone.endsWith(phoneLast4)) {
      throw new BadRequestException({
        code: "phone_verification_failed",
        message: "Last 4 digits do not match",
      });
    }

    const invoice = await this.findInvoiceOrThrow(
      payload.clubId,
      payload.invoiceId,
    );
    const club = await this.clubsService.findById(payload.clubId);

    return {
      cliqAlias: club?.cliqAlias ?? null,
      amountJod: invoice.amountJod,
      referenceCode: invoice.referenceCode,
      status: invoice.status,
      memberName: member.name,
    };
  }

  async markPublicPaid(token: string): Promise<InvoiceEntity> {
    const payload = this.magicLinkService.verify(token);
    if (payload.purpose !== "payment" || !payload.invoiceId) {
      throw new BadRequestException({
        code: "invalid_magic_link",
        message: "Invalid payment link",
      });
    }

    const scope = await this.tenantScopeService.resolve(payload.clubId);
    const repo = await this.tenantConnections.getRepository(
      scope.databaseName,
      InvoiceEntity,
    );
    const invoice = await repo.findOne({
      where: { id: payload.invoiceId, clubId: scope.clubId },
    });

    if (!invoice) {
      throw new NotFoundException({
        code: "invoice_not_found",
        message: "Invoice not found",
      });
    }

    const next = transitionInvoiceStatus(invoice.status, "member_marked_paid");
    if (!next) {
      throw new BadRequestException({
        code: "invalid_invoice_transition",
        message: "Invoice cannot be marked as paid",
      });
    }

    invoice.status = next;
    invoice.markedPaidAt = new Date();
    const saved = await repo.save(invoice);

    await this.activityFeed.record(scope.clubId, "payment_pending", {
      invoiceId: saved.id,
      referenceCode: saved.referenceCode,
    });
    await this.pushService.notifyClubAdmins(
      scope.clubId,
      "دفعة بانتظار التأكيد",
      saved.referenceCode,
      { invoiceId: saved.id },
    );

    return saved;
  }

  async listPending(clubId: string): Promise<InvoiceEntity[]> {
    await this.featureGating.assertFeatureEnabled(clubId, "fees");
    const scope = await this.tenantScopeService.resolve(clubId);
    const repo = await this.tenantConnections.getRepository(
      scope.databaseName,
      InvoiceEntity,
    );
    return repo.find({
      where: { clubId: scope.clubId, status: "pending_confirmation" },
      order: { markedPaidAt: "DESC" },
    });
  }

  async confirmInvoice(clubId: string, invoiceId: string): Promise<InvoiceEntity> {
    return this.transitionAdmin(clubId, invoiceId, "admin_confirmed", "payment_confirmed");
  }

  async rejectInvoice(clubId: string, invoiceId: string): Promise<InvoiceEntity> {
    return this.transitionAdmin(clubId, invoiceId, "admin_rejected", "payment_rejected");
  }

  async recordCash(clubId: string, invoiceId: string): Promise<InvoiceEntity> {
    await this.featureGating.assertFeatureEnabled(clubId, "fees");
    const scope = await this.tenantScopeService.resolve(clubId);
    const repo = await this.tenantConnections.getRepository(
      scope.databaseName,
      InvoiceEntity,
    );
    const invoice = await repo.findOne({
      where: { id: invoiceId, clubId: scope.clubId },
    });

    if (!invoice) {
      throw new NotFoundException({
        code: "invoice_not_found",
        message: "Invoice not found",
      });
    }

    invoice.status = "paid";
    invoice.confirmedAt = new Date();
    const saved = await repo.save(invoice);

    await this.activityFeed.record(scope.clubId, "payment_confirmed", {
      invoiceId: saved.id,
      referenceCode: saved.referenceCode,
      method: "cash",
    });

    return saved;
  }

  async getDashboardStats(clubId: string) {
    await this.featureGating.assertFeatureEnabled(clubId, "fees");
    const scope = await this.tenantScopeService.resolve(clubId);
    await this.applyOverdueMarks(scope.databaseName, scope.clubId);

    const dataSource = await this.tenantConnections.getDataSource(
      scope.databaseName,
    );
    const rows = await dataSource.query<
      { collected: string; outstanding: string; overdue: string }[]
    >(
      `
        SELECT
          COALESCE(SUM(amount_jod) FILTER (WHERE status = 'paid'), 0)::text AS collected,
          COALESCE(SUM(amount_jod) FILTER (WHERE status = 'unpaid'), 0)::text AS outstanding,
          COALESCE(SUM(amount_jod) FILTER (WHERE status = 'overdue'), 0)::text AS overdue
        FROM invoices
        WHERE club_id = $1
      `,
      [scope.clubId],
    );

    return {
      collectedJod: rows[0]?.collected ?? "0",
      outstandingJod: rows[0]?.outstanding ?? "0",
      overdueJod: rows[0]?.overdue ?? "0",
    };
  }

  private async transitionAdmin(
    clubId: string,
    invoiceId: string,
    action: "admin_confirmed" | "admin_rejected",
    activityType: string,
  ): Promise<InvoiceEntity> {
    await this.featureGating.assertFeatureEnabled(clubId, "fees");
    const scope = await this.tenantScopeService.resolve(clubId);
    const repo = await this.tenantConnections.getRepository(
      scope.databaseName,
      InvoiceEntity,
    );
    const invoice = await repo.findOne({
      where: { id: invoiceId, clubId: scope.clubId },
    });

    if (!invoice) {
      throw new NotFoundException({
        code: "invoice_not_found",
        message: "Invoice not found",
      });
    }

    const next = transitionInvoiceStatus(invoice.status, action);
    if (!next) {
      throw new DomainException(
        "invalid_invoice_transition",
        "Invoice cannot transition to the requested status",
      );
    }

    invoice.status = next;
    if (action === "admin_confirmed") {
      invoice.confirmedAt = new Date();
    }
    if (action === "admin_rejected") {
      invoice.markedPaidAt = null;
    }

    const saved = await repo.save(invoice);
    await this.activityFeed.record(scope.clubId, activityType, {
      invoiceId: saved.id,
      referenceCode: saved.referenceCode,
    });

    return saved;
  }

  private async saveInvoice(
    databaseName: string,
    input: {
      clubId: string;
      memberId: string;
      feeTypeId: string;
      amountJod: string;
      dueDate: string;
    },
  ): Promise<InvoiceEntity> {
    const repo = await this.tenantConnections.getRepository(
      databaseName,
      InvoiceEntity,
    );

    for (let attempt = 0; attempt < 5; attempt += 1) {
      try {
        return await repo.save({
          ...input,
          status: "unpaid",
          referenceCode: generateReferenceCode(),
          markedPaidAt: null,
          confirmedAt: null,
        });
      } catch {
        if (attempt === 4) {
          throw new ConflictException({
            code: "reference_code_collision",
            message: "Could not generate a unique reference code",
          });
        }
      }
    }

    throw new ConflictException({
      code: "reference_code_collision",
      message: "Could not generate a unique reference code",
    });
  }

  private async findFeeTypeOrThrow(
    databaseName: string,
    clubId: string,
    feeTypeId: string,
  ): Promise<FeeTypeEntity> {
    const repo = await this.tenantConnections.getRepository(
      databaseName,
      FeeTypeEntity,
    );
    const feeType = await repo.findOne({ where: { id: feeTypeId, clubId } });
    if (!feeType) {
      throw new NotFoundException({
        code: "fee_type_not_found",
        message: "Fee type not found",
      });
    }
    return feeType;
  }

  private async findInvoiceOrThrow(
    clubId: string,
    invoiceId: string,
  ): Promise<InvoiceEntity> {
    const scope = await this.tenantScopeService.resolve(clubId);
    const repo = await this.tenantConnections.getRepository(
      scope.databaseName,
      InvoiceEntity,
    );
    const invoice = await repo.findOne({
      where: { id: invoiceId, clubId: scope.clubId },
    });
    if (!invoice) {
      throw new NotFoundException({
        code: "invoice_not_found",
        message: "Invoice not found",
      });
    }
    return invoice;
  }

  private async applyOverdueMarks(
    databaseName: string,
    clubId: string,
  ): Promise<void> {
    const repo = await this.tenantConnections.getRepository(
      databaseName,
      InvoiceEntity,
    );
    const unpaid = await repo
      .createQueryBuilder("invoice")
      .where("invoice.club_id = :clubId", { clubId })
      .andWhere("invoice.status = 'unpaid'")
      .andWhere("invoice.due_date < CURRENT_DATE")
      .getMany();

    for (const invoice of unpaid) {
      const next = transitionInvoiceStatus(invoice.status, "mark_overdue");
      if (next) {
        invoice.status = next;
        await repo.save(invoice);
      }
    }
  }
}
