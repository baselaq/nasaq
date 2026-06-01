export type InvoiceStatus =
  | "unpaid"
  | "pending_confirmation"
  | "paid"
  | "overdue";

export type InvoiceTransition =
  | "member_marked_paid"
  | "admin_confirmed"
  | "admin_rejected"
  | "mark_overdue";

export function transitionInvoiceStatus(
  current: InvoiceStatus,
  action: InvoiceTransition,
): InvoiceStatus | null {
  switch (action) {
    case "member_marked_paid":
      return current === "unpaid" || current === "overdue"
        ? "pending_confirmation"
        : null;
    case "admin_confirmed":
      return current === "pending_confirmation" ? "paid" : null;
    case "admin_rejected":
      return current === "pending_confirmation" ? "unpaid" : null;
    case "mark_overdue":
      return current === "unpaid" ? "overdue" : null;
    default:
      return null;
  }
}

export function isInvoicePayable(status: InvoiceStatus): boolean {
  return status === "unpaid" || status === "overdue";
}
