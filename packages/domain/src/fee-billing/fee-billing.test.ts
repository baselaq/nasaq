import { describe, expect, it } from "vitest";
import {
  isInvoicePayable,
  transitionInvoiceStatus,
} from "./index.js";

describe("fee-billing state machine", () => {
  it("transitions unpaid to pending_confirmation on member_marked_paid", () => {
    expect(
      transitionInvoiceStatus("unpaid", "member_marked_paid"),
    ).toBe("pending_confirmation");
  });

  it("transitions overdue to pending_confirmation on member_marked_paid", () => {
    expect(
      transitionInvoiceStatus("overdue", "member_marked_paid"),
    ).toBe("pending_confirmation");
  });

  it("transitions pending_confirmation to paid on admin_confirmed", () => {
    expect(
      transitionInvoiceStatus("pending_confirmation", "admin_confirmed"),
    ).toBe("paid");
  });

  it("transitions pending_confirmation to unpaid on admin_rejected", () => {
    expect(
      transitionInvoiceStatus("pending_confirmation", "admin_rejected"),
    ).toBe("unpaid");
  });

  it("transitions unpaid to overdue on mark_overdue", () => {
    expect(transitionInvoiceStatus("unpaid", "mark_overdue")).toBe("overdue");
  });

  it("rejects invalid transitions", () => {
    expect(
      transitionInvoiceStatus("paid", "member_marked_paid"),
    ).toBeNull();
    expect(
      transitionInvoiceStatus("unpaid", "admin_confirmed"),
    ).toBeNull();
  });

  it("identifies payable invoices", () => {
    expect(isInvoicePayable("unpaid")).toBe(true);
    expect(isInvoicePayable("overdue")).toBe(true);
    expect(isInvoicePayable("paid")).toBe(false);
    expect(isInvoicePayable("pending_confirmation")).toBe(false);
  });
});
