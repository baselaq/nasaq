export const INVOICES_CREATED_EVENT = "fee.invoices.created";
export const INVOICE_PENDING_CONFIRMATION_EVENT = "fee.invoice.pending_confirmation";
export const INVOICE_PAID_EVENT = "fee.invoice.paid";

export type InvoicesCreatedEvent = {
  clubId: string;
  count: number;
  invoiceId?: string;
  memberId?: string;
  referenceCode?: string;
  feeTypeId?: string;
};

export type InvoicePendingConfirmationEvent = {
  clubId: string;
  invoiceId: string;
  referenceCode: string;
  pushTitle: string;
  pushBody: string;
};

export type InvoicePaidEvent = {
  clubId: string;
  activityType: string;
  invoiceId: string;
  referenceCode: string;
  method?: string;
};
