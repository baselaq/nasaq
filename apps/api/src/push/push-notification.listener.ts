import { Inject, Injectable } from "@nestjs/common";
import { OnEvent } from "@nestjs/event-emitter";
import {
  EVENT_CREATED_EVENT,
  RSVP_RECEIVED_EVENT,
  type EventCreatedEvent,
  type RsvpReceivedEvent,
} from "../shared/events/event.events.js";
import {
  INVOICE_PENDING_CONFIRMATION_EVENT,
  type InvoicePendingConfirmationEvent,
} from "../shared/events/fee-billing.events.js";
import { PushService } from "./push.service.js";

@Injectable()
export class PushNotificationListener {
  constructor(@Inject(PushService) private readonly pushService: PushService) {}

  @OnEvent(EVENT_CREATED_EVENT)
  async onEventCreated(event: EventCreatedEvent): Promise<void> {
    await this.pushService.notifyClubAdmins(
      event.clubId,
      event.pushTitle,
      event.pushBody,
      { eventId: event.eventId },
    );
  }

  @OnEvent(RSVP_RECEIVED_EVENT)
  async onRsvpReceived(event: RsvpReceivedEvent): Promise<void> {
    await this.pushService.notifyClubAdmins(
      event.clubId,
      event.pushTitle,
      event.pushBody,
      { eventId: event.eventId, memberId: event.memberId },
    );
  }

  @OnEvent(INVOICE_PENDING_CONFIRMATION_EVENT)
  async onInvoicePendingConfirmation(
    event: InvoicePendingConfirmationEvent,
  ): Promise<void> {
    await this.pushService.notifyClubAdmins(
      event.clubId,
      event.pushTitle,
      event.pushBody,
      { invoiceId: event.invoiceId },
    );
  }
}
