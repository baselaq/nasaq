import type { EventEntity, EventType } from "../entities/event.entity.js";
import type { EventSeriesEntity } from "../entities/event-series.entity.js";
import type { RsvpEntity, RsvpStatus } from "../entities/rsvp.entity.js";

export const EVENTS_REPOSITORY = Symbol("EVENTS_REPOSITORY");

export type ListEventsFilters = {
  teamIds?: string[];
  type?: EventType;
  from?: Date;
  to?: Date;
};

export type SaveEventInput = {
  clubId: string;
  teamId: string | null;
  seriesId: string | null;
  type: EventType;
  title: string;
  startAt: Date;
  endAt: Date;
  location: string | null;
  mapsUrl: string | null;
};

export type SaveEventSeriesInput = {
  clubId: string;
  teamId: string | null;
  type: EventType;
  title: string;
  location: string | null;
  mapsUrl: string | null;
  rrule: string;
  seriesStart: Date;
  seriesEnd: Date;
};

export interface EventsRepository {
  findByClubId(
    databaseName: string,
    clubId: string,
    filters: ListEventsFilters,
  ): Promise<EventEntity[]>;

  findByIdAndClubId(
    databaseName: string,
    id: string,
    clubId: string,
  ): Promise<EventEntity | null>;

  save(databaseName: string, input: SaveEventInput): Promise<EventEntity>;

  saveMany(databaseName: string, inputs: SaveEventInput[]): Promise<EventEntity[]>;

  update(
    databaseName: string,
    id: string,
    clubId: string,
    patch: Partial<SaveEventInput>,
  ): Promise<EventEntity | null>;

  delete(databaseName: string, id: string, clubId: string): Promise<boolean>;

  findBySeriesId(
    databaseName: string,
    seriesId: string,
    clubId: string,
    fromStartAt?: Date,
  ): Promise<EventEntity[]>;

  deleteMany(
    databaseName: string,
    ids: string[],
    clubId: string,
  ): Promise<number>;

  saveSeries(
    databaseName: string,
    input: SaveEventSeriesInput,
  ): Promise<EventSeriesEntity>;

  setRsvp(
    databaseName: string,
    eventId: string,
    memberId: string,
    status: RsvpStatus,
  ): Promise<RsvpEntity>;

  getRsvpSummary(
    databaseName: string,
    eventId: string,
  ): Promise<Record<RsvpStatus, number>>;

  findRsvp(
    databaseName: string,
    eventId: string,
    memberId: string,
  ): Promise<RsvpEntity | null>;
}
