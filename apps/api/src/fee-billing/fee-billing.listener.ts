import { Inject, Injectable } from "@nestjs/common";
import { OnEvent } from "@nestjs/event-emitter";
import {
  INVOICE_PENDING_CONFIRMATION_EVENT,
  type InvoicePendingConfirmationEvent,
} from "../shared/events/fee-billing.events.js";
import { ActivityFeedService } from "../activity-feed/activity-feed.service.js";

@Injectable()
export class FeeBillingActivityListener {
  constructor(
    @Inject(ActivityFeedService)
    private readonly activityFeed: ActivityFeedService,
  ) {}

  @OnEvent(INVOICE_PENDING_CONFIRMATION_EVENT)
  async onInvoicePendingConfirmation(
    event: InvoicePendingConfirmationEvent,
  ): Promise<void> {
    await this.activityFeed.record(event.clubId, "payment_pending", {
      invoiceId: event.invoiceId,
      referenceCode: event.referenceCode,
    });
  }
}
