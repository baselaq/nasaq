import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  ParseUUIDPipe,
  Post,
} from "@nestjs/common";
import { ActiveClubId } from "../shared/decorators/active-club-id.decorator.js";
import { Roles } from "../shared/decorators/roles.decorator.js";
import {
  BulkAssignInvoicesDto,
  CreateInvoiceDto,
} from "./dto/create-invoice.dto.js";
import { InvoiceResponseDto } from "./dto/invoice-response.dto.js";
import { FeeBillingService } from "./fee-billing.service.js";

@Controller("invoices")
@Roles("admin")
export class InvoicesController {
  constructor(
    @Inject(FeeBillingService) private readonly feeBillingService: FeeBillingService,
  ) {}

  @Get()
  async list(@ActiveClubId() clubId: string) {
    const rows = await this.feeBillingService.listInvoices(clubId);
    return rows.map((row) => InvoiceResponseDto.fromEntity(row));
  }

  @Get("pending")
  async listPending(@ActiveClubId() clubId: string) {
    const rows = await this.feeBillingService.listPending(clubId);
    return rows.map((row) => InvoiceResponseDto.fromEntity(row));
  }

  @Get("dashboard-stats")
  getDashboardStats(@ActiveClubId() clubId: string) {
    return this.feeBillingService.getDashboardStats(clubId);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @ActiveClubId() clubId: string,
    @Body() body: CreateInvoiceDto,
  ) {
    const row = await this.feeBillingService.createInvoice(clubId, body);
    return InvoiceResponseDto.fromEntity(row);
  }

  @Post("bulk")
  @HttpCode(HttpStatus.CREATED)
  async bulkAssign(
    @ActiveClubId() clubId: string,
    @Body() body: BulkAssignInvoicesDto,
  ) {
    const rows = await this.feeBillingService.bulkAssignInvoices(clubId, body);
    return rows.map((row) => InvoiceResponseDto.fromEntity(row));
  }

  @Post(":id/payment-link")
  createPaymentLink(
    @ActiveClubId() clubId: string,
    @Param("id", ParseUUIDPipe) id: string,
  ) {
    return this.feeBillingService.createPaymentLink(clubId, id);
  }

  @Post(":id/confirm")
  async confirm(
    @ActiveClubId() clubId: string,
    @Param("id", ParseUUIDPipe) id: string,
  ) {
    const row = await this.feeBillingService.confirmInvoice(clubId, id);
    return InvoiceResponseDto.fromEntity(row);
  }

  @Post(":id/reject")
  async reject(
    @ActiveClubId() clubId: string,
    @Param("id", ParseUUIDPipe) id: string,
  ) {
    const row = await this.feeBillingService.rejectInvoice(clubId, id);
    return InvoiceResponseDto.fromEntity(row);
  }

  @Post(":id/record-cash")
  async recordCash(
    @ActiveClubId() clubId: string,
    @Param("id", ParseUUIDPipe) id: string,
  ) {
    const row = await this.feeBillingService.recordCash(clubId, id);
    return InvoiceResponseDto.fromEntity(row);
  }
}
