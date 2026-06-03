import type { FeeTypeEntity } from "../entities/fee-type.entity.js";
import type { InvoiceEntity } from "../entities/invoice.entity.js";

export const FEE_BILLING_REPOSITORY = Symbol("FEE_BILLING_REPOSITORY");

export type SaveFeeTypeInput = {
  clubId: string;
  name: string;
  defaultAmountJod: string;
};

export type UpdateFeeTypeInput = {
  name?: string;
  defaultAmountJod?: string;
};

export type SaveInvoiceInput = {
  clubId: string;
  memberId: string;
  feeTypeId: string;
  amountJod: string;
  dueDate: string;
  status: InvoiceEntity["status"];
  referenceCode: string;
  markedPaidAt: Date | null;
  confirmedAt: Date | null;
};

export type InvoiceDashboardStats = {
  collectedJod: string;
  outstandingJod: string;
  overdueJod: string;
};

export interface FeeBillingRepository {
  listFeeTypes(databaseName: string, clubId: string): Promise<FeeTypeEntity[]>;
  saveFeeType(
    databaseName: string,
    input: SaveFeeTypeInput,
  ): Promise<FeeTypeEntity>;
  findFeeTypeById(
    databaseName: string,
    clubId: string,
    feeTypeId: string,
  ): Promise<FeeTypeEntity | null>;
  updateFeeType(
    databaseName: string,
    feeType: FeeTypeEntity,
  ): Promise<FeeTypeEntity>;
  deleteFeeType(
    databaseName: string,
    clubId: string,
    feeTypeId: string,
  ): Promise<boolean>;

  listInvoices(databaseName: string, clubId: string): Promise<InvoiceEntity[]>;
  saveInvoice(
    databaseName: string,
    input: SaveInvoiceInput,
  ): Promise<InvoiceEntity>;
  findInvoiceById(
    databaseName: string,
    clubId: string,
    invoiceId: string,
  ): Promise<InvoiceEntity | null>;
  updateInvoice(
    databaseName: string,
    invoice: InvoiceEntity,
  ): Promise<InvoiceEntity>;
  listPendingInvoices(
    databaseName: string,
    clubId: string,
  ): Promise<InvoiceEntity[]>;
  listUnpaidPastDue(
    databaseName: string,
    clubId: string,
  ): Promise<InvoiceEntity[]>;
  getDashboardStats(
    databaseName: string,
    clubId: string,
  ): Promise<InvoiceDashboardStats>;
}
