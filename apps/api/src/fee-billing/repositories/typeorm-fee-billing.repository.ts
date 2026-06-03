import { Inject, Injectable } from "@nestjs/common";
import { TenantConnectionService } from "../../database/tenant-connection.service.js";
import { FeeTypeEntity } from "../entities/fee-type.entity.js";
import { InvoiceEntity } from "../entities/invoice.entity.js";
import type {
  FeeBillingRepository,
  InvoiceDashboardStats,
  SaveFeeTypeInput,
  SaveInvoiceInput,
} from "./fee-billing.repository.interface.js";

@Injectable()
export class TypeOrmFeeBillingRepository implements FeeBillingRepository {
  constructor(
    @Inject(TenantConnectionService)
    private readonly tenantConnections: TenantConnectionService,
  ) {}

  async listFeeTypes(
    databaseName: string,
    clubId: string,
  ): Promise<FeeTypeEntity[]> {
    const repo = await this.tenantConnections.getRepository(
      databaseName,
      FeeTypeEntity,
    );
    return repo.find({
      where: { clubId },
      order: { name: "ASC" },
    });
  }

  async saveFeeType(
    databaseName: string,
    input: SaveFeeTypeInput,
  ): Promise<FeeTypeEntity> {
    const repo = await this.tenantConnections.getRepository(
      databaseName,
      FeeTypeEntity,
    );
    return repo.save(input);
  }

  async findFeeTypeById(
    databaseName: string,
    clubId: string,
    feeTypeId: string,
  ): Promise<FeeTypeEntity | null> {
    const repo = await this.tenantConnections.getRepository(
      databaseName,
      FeeTypeEntity,
    );
    return repo.findOne({ where: { id: feeTypeId, clubId } });
  }

  async updateFeeType(
    databaseName: string,
    feeType: FeeTypeEntity,
  ): Promise<FeeTypeEntity> {
    const repo = await this.tenantConnections.getRepository(
      databaseName,
      FeeTypeEntity,
    );
    return repo.save(feeType);
  }

  async deleteFeeType(
    databaseName: string,
    clubId: string,
    feeTypeId: string,
  ): Promise<boolean> {
    const repo = await this.tenantConnections.getRepository(
      databaseName,
      FeeTypeEntity,
    );
    const result = await repo.delete({ id: feeTypeId, clubId });
    return (result.affected ?? 0) > 0;
  }

  async listInvoices(
    databaseName: string,
    clubId: string,
  ): Promise<InvoiceEntity[]> {
    const repo = await this.tenantConnections.getRepository(
      databaseName,
      InvoiceEntity,
    );
    return repo.find({
      where: { clubId },
      order: { dueDate: "DESC" },
    });
  }

  async saveInvoice(
    databaseName: string,
    input: SaveInvoiceInput,
  ): Promise<InvoiceEntity> {
    const repo = await this.tenantConnections.getRepository(
      databaseName,
      InvoiceEntity,
    );
    return repo.save(input);
  }

  async findInvoiceById(
    databaseName: string,
    clubId: string,
    invoiceId: string,
  ): Promise<InvoiceEntity | null> {
    const repo = await this.tenantConnections.getRepository(
      databaseName,
      InvoiceEntity,
    );
    return repo.findOne({ where: { id: invoiceId, clubId } });
  }

  async updateInvoice(
    databaseName: string,
    invoice: InvoiceEntity,
  ): Promise<InvoiceEntity> {
    const repo = await this.tenantConnections.getRepository(
      databaseName,
      InvoiceEntity,
    );
    return repo.save(invoice);
  }

  async listPendingInvoices(
    databaseName: string,
    clubId: string,
  ): Promise<InvoiceEntity[]> {
    const repo = await this.tenantConnections.getRepository(
      databaseName,
      InvoiceEntity,
    );
    return repo.find({
      where: { clubId, status: "pending_confirmation" },
      order: { markedPaidAt: "DESC" },
    });
  }

  async listUnpaidPastDue(
    databaseName: string,
    clubId: string,
  ): Promise<InvoiceEntity[]> {
    const repo = await this.tenantConnections.getRepository(
      databaseName,
      InvoiceEntity,
    );
    return repo
      .createQueryBuilder("invoice")
      .where("invoice.club_id = :clubId", { clubId })
      .andWhere("invoice.status = 'unpaid'")
      .andWhere("invoice.due_date < CURRENT_DATE")
      .getMany();
  }

  async getDashboardStats(
    databaseName: string,
    clubId: string,
  ): Promise<InvoiceDashboardStats> {
    const dataSource = await this.tenantConnections.getDataSource(databaseName);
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
      [clubId],
    );

    return {
      collectedJod: rows[0]?.collected ?? "0",
      outstandingJod: rows[0]?.outstanding ?? "0",
      overdueJod: rows[0]?.overdue ?? "0",
    };
  }
}
