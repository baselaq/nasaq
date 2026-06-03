import type { ActivityEventEntity } from "../entities/activity-event.entity.js";

export const ACTIVITY_FEED_REPOSITORY = Symbol("ACTIVITY_FEED_REPOSITORY");

export type SaveActivityEventInput = {
  clubId: string;
  type: string;
  payload: Record<string, unknown>;
};

export interface ActivityFeedRepository {
  save(
    databaseName: string,
    input: SaveActivityEventInput,
  ): Promise<ActivityEventEntity>;
  listByClubId(
    databaseName: string,
    clubId: string,
    take: number,
  ): Promise<ActivityEventEntity[]>;
}
