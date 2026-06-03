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
import { EventEmitter2 } from "@nestjs/event-emitter";
import { ClubsService } from "../clubs/clubs.service.js";
import { TenantScopeService } from "../clubs/tenant-scope.service.js";
import { MembersService } from "../members/members.service.js";
import { MagicLinkService } from "../shared/services/magic-link.service.js";
import { FeatureGatingService } from "../shared/services/feature-gating.service.js";
import { DomainException } from "../shared/exceptions/domain.exception.js";
import {
  INVOICE_PAID_EVENT,
  INVOICE_PENDING_CONFIRMATION_EVENT,
  INVOICES_CREATED_EVENT,
  type InvoicePaidEvent,
  type InvoicePendingConfirmationEvent,
  type InvoicesCreatedEvent,
} from "../shared/events/fee-billing.events.js";
import type { CreateInvoiceDto, BulkAssignInvoicesDto } from "./dto/create-invoice.dto.js";
import type { CreateFeeTypeDto } from "./dto/create-fee-type.dto.js";
import type { UpdateFeeTypeDto } from "./dto/update-fee-type.dto.js";
import { FeeTypeEntity } from "./entities/fee-type.entity.js";
import { InvoiceEntity } from "./entities/invoice.entity.js";
import {
  FEE_BILLING_REPOSITORY,
  type FeeBillingRepository,
} from "./repositories/fee-billing.repository.interface.js";
import { generateReferenceCode } from "./utils/reference-code.util.js";

@Injectable()
export class FeeBillingService {
  constructor(
    @Inject(TenantScopeService)
    private readonly tenantScopeService: TenantScopeService,
    @Inject(FEE_BILLING_REPOSITORY)
    private readonly feeBillingRepository: FeeBillingRepository,
    @Inject(FeatureGatingService)
    private readonly featureGating: FeatureGatingService,
    @Inject(ClubsService) private readonly clubsService: ClubsService,
    @Inject(MembersService) private readonly membersService: MembersService,
    @Inject(MagicLinkService) private readonly magicLinkService: MagicLinkService,
    @Inject(EventEmitter2) private readonly eventEmitter: EventEmitter2,
  ) {}

  async listFeeTypes(clubId: string): Promise<FeeTypeEntity[]> {
    await this.featureGating.assertFeatureEnabled(clubId, "fees");
    const scope = await this.tenantScopeService.resolve(clubId);
    return this.feeBillingRepository.listFeeTypes(
      scope.databaseName,
      scope.clubId,
    );
  }

  async createFeeType(
    clubId: string,
    body: CreateFeeTypeDto,
  ): Promise<FeeTypeEntity> {
    await this.featureGating.assertFeatureEnabled(clubId, "fees");
    const scope = await this.tenantScopeService.resolve(clubId);

    try {
      return await this.feeBillingRepository.saveFeeType(scope.databaseName, {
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
    const existing = await this.feeBillingRepository.findFeeTypeById(
      scope.databaseName,
      scope.clubId,
      feeTypeId,
    );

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

    return this.feeBillingRepository.updateFeeType(scope.databaseName, existing);
  }

  async deleteFeeType(clubId: string, feeTypeId: string): Promise<void> {
    await this.featureGating.assertFeatureEnabled(clubId, "fees");
    const scope = await this.tenantScopeService.resolve(clubId);
    const deleted = await this.feeBillingRepository.deleteFeeType(
      scope.databaseName,
      scope.clubId,
      feeTypeId,
    );

    if (!deleted) {
      throw new NotFoundException({
        code: "fee_type_not_found",
        message: "Fee type not found",
      });
    }
  }

  async listInvoices(clubId: string): Promise<InvoiceEntity[]> {
    await this.featureGating.assertFeatureEnabled(clubId, "fees");
    const scope = await this.tenantScopeService.resolve(clubId);
    await this.applyOverdueMarks(scope.databaseName, scope.clubId);
    return this.feeBillingRepository.listInvoices(
      scope.databaseName,
      scope.clubId,
    );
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

    this.eventEmitter.emit(
      INVOICES_CREATED_EVENT,
      {
        clubId: scope.clubId,
        count: 1,
        invoiceId: invoice.id,
        memberId: invoice.memberId,
        referenceCode: invoice.referenceCode,
      } satisfies InvoicesCreatedEvent,
    );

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
      this.eventEmitter.emit(
        INVOICES_CREATED_EVENT,
        {
          clubId: scope.clubId,
          count: created.length,
          feeTypeId: feeType.id,
        } satisfies InvoicesCreatedEvent,
      );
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
    const invoice = await this.feeBillingRepository.findInvoiceById(
      scope.databaseName,
      scope.clubId,
      payload.invoiceId,
    );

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
    const saved = await this.feeBillingRepository.updateInvoice(
      scope.databaseName,
      invoice,
    );

    this.eventEmitter.emit(
      INVOICE_PENDING_CONFIRMATION_EVENT,
      {
        clubId: scope.clubId,
        invoiceId: saved.id,
        referenceCode: saved.referenceCode,
        pushTitle: "دفعة بانتظار التأكيد",
        pushBody: saved.referenceCode,
      } satisfies InvoicePendingConfirmationEvent,
    );

    return saved;
  }

  async listPending(clubId: string): Promise<InvoiceEntity[]> {
    await this.featureGating.assertFeatureEnabled(clubId, "fees");
    const scope = await this.tenantScopeService.resolve(clubId);
    return this.feeBillingRepository.listPendingInvoices(
      scope.databaseName,
      scope.clubId,
    );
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
    const invoice = await this.feeBillingRepository.findInvoiceById(
      scope.databaseName,
      scope.clubId,
      invoiceId,
    );

    if (!invoice) {
      throw new NotFoundException({
        code: "invoice_not_found",
        message: "Invoice not found",
      });
    }

    invoice.status = "paid";
    invoice.confirmedAt = new Date();
    const saved = await this.feeBillingRepository.updateInvoice(
      scope.databaseName,
      invoice,
    );

    this.eventEmitter.emit(
      INVOICE_PAID_EVENT,
      {
        clubId: scope.clubId,
        activityType: "payment_confirmed",
        invoiceId: saved.id,
        referenceCode: saved.referenceCode,
        method: "cash",
      } satisfies InvoicePaidEvent,
    );

    return saved;
  }

  async getDashboardStats(clubId: string) {
    await this.featureGating.assertFeatureEnabled(clubId, "fees");
    const scope = await this.tenantScopeService.resolve(clubId);
    await this.applyOverdueMarks(scope.databaseName, scope.clubId);
    return this.feeBillingRepository.getDashboardStats(
      scope.databaseName,
      scope.clubId,
    );
  }

  private async transitionAdmin(
    clubId: string,
    invoiceId: string,
    action: "admin_confirmed" | "admin_rejected",
    activityType: string,
  ): Promise<InvoiceEntity> {
    await this.featureGating.assertFeatureEnabled(clubId, "fees");
    const scope = await this.tenantScopeService.resolve(clubId);
    const invoice = await this.feeBillingRepository.findInvoiceById(
      scope.databaseName,
      scope.clubId,
      invoiceId,
    );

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

    const saved = await this.feeBillingRepository.updateInvoice(
      scope.databaseName,
      invoice,
    );

    this.eventEmitter.emit(
      INVOICE_PAID_EVENT,
      {
        clubId: scope.clubId,
        activityType,
        invoiceId: saved.id,
        referenceCode: saved.referenceCode,
      } satisfies InvoicePaidEvent,
    );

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
    for (let attempt = 0; attempt < 5; attempt += 1) {
      try {
        return await this.feeBillingRepository.saveInvoice(databaseName, {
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
    const feeType = await this.feeBillingRepository.findFeeTypeById(
      databaseName,
      clubId,
      feeTypeId,
    );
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
    const invoice = await this.feeBillingRepository.findInvoiceById(
      scope.databaseName,
      scope.clubId,
      invoiceId,
    );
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
    const unpaid = await this.feeBillingRepository.listUnpaidPastDue(
      databaseName,
      clubId,
    );

    for (const invoice of unpaid) {
      const next = transitionInvoiceStatus(invoice.status, "mark_overdue");
      if (next) {
        invoice.status = next;
        await this.feeBillingRepository.updateInvoice(databaseName, invoice);
      }
    }
  }
}
