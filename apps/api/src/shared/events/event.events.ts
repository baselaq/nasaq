export const EVENT_CREATED_EVENT = "event.created";
export const RSVP_RECEIVED_EVENT = "event.rsvp.received";

export type EventCreatedEvent = {
  clubId: string;
  eventId: string;
  title: string;
  teamId: string | null;
  pushTitle: string;
  pushBody: string;
};

export type RsvpReceivedEvent = {
  clubId: string;
  eventId: string;
  memberId: string;
  status: string;
  pushTitle: string;
  pushBody: string;
};
