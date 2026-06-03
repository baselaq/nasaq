import { Inject, Injectable } from "@nestjs/common";
import { OnEvent } from "@nestjs/event-emitter";
import {
  ANNOUNCEMENT_PUBLISHED_EVENT,
  type AnnouncementPublishedEvent,
} from "../shared/events/announcement.events.js";
import {
  EVENT_CREATED_EVENT,
  RSVP_RECEIVED_EVENT,
  type EventCreatedEvent,
  type RsvpReceivedEvent,
} from "../shared/events/event.events.js";
import {
  INVOICE_PAID_EVENT,
  INVOICES_CREATED_EVENT,
  type InvoicePaidEvent,
  type InvoicesCreatedEvent,
} from "../shared/events/fee-billing.events.js";
import {
  MEMBER_CREATED_EVENT,
  MEMBER_SELF_REGISTERED_EVENT,
  type MemberCreatedEvent,
  type MemberSelfRegisteredEvent,
} from "../shared/events/member.events.js";
import { ActivityFeedService } from "./activity-feed.service.js";

@Injectable()
export class ActivityFeedListener {
  constructor(
    @Inject(ActivityFeedService)
    private readonly activityFeed: ActivityFeedService,
  ) {}

  @OnEvent(MEMBER_CREATED_EVENT)
  async onMemberCreated(event: MemberCreatedEvent): Promise<void> {
    await this.activityFeed.record(event.clubId, "member_created", {
      memberId: event.memberId,
      name: event.name,
      teamIds: event.teamIds,
    });
  }

  @OnEvent(MEMBER_SELF_REGISTERED_EVENT)
  async onMemberSelfRegistered(event: MemberSelfRegisteredEvent): Promise<void> {
    await this.activityFeed.record(event.clubId, "member_self_registered", {
      memberId: event.memberId,
      name: event.name,
    });
  }

  @OnEvent(INVOICES_CREATED_EVENT)
  async onInvoicesCreated(event: InvoicesCreatedEvent): Promise<void> {
    const payload =
      event.count === 1 && event.invoiceId
        ? {
            invoiceId: event.invoiceId,
            memberId: event.memberId,
            referenceCode: event.referenceCode,
          }
        : { count: event.count, feeTypeId: event.feeTypeId };

    await this.activityFeed.record(event.clubId, "invoice_created", payload);
  }

  @OnEvent(INVOICE_PAID_EVENT)
  async onInvoicePaid(event: InvoicePaidEvent): Promise<void> {
    await this.activityFeed.record(event.clubId, event.activityType, {
      invoiceId: event.invoiceId,
      referenceCode: event.referenceCode,
      ...(event.method ? { method: event.method } : {}),
    });
  }

  @OnEvent(ANNOUNCEMENT_PUBLISHED_EVENT)
  async onAnnouncementPublished(
    event: AnnouncementPublishedEvent,
  ): Promise<void> {
    await this.activityFeed.record(event.clubId, "announcement_published", {
      announcementId: event.announcementId,
      audienceType: event.audienceType,
      audienceRef: event.audienceRef,
    });
  }

  @OnEvent(EVENT_CREATED_EVENT)
  async onEventCreated(event: EventCreatedEvent): Promise<void> {
    await this.activityFeed.record(event.clubId, "event_created", {
      eventId: event.eventId,
      title: event.title,
      teamId: event.teamId,
    });
  }

  @OnEvent(RSVP_RECEIVED_EVENT)
  async onRsvpReceived(event: RsvpReceivedEvent): Promise<void> {
    await this.activityFeed.record(event.clubId, "rsvp_received", {
      eventId: event.eventId,
      memberId: event.memberId,
      status: event.status,
    });
  }
}
