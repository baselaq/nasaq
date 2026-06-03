import type { AnnouncementEntity } from "../entities/announcement.entity.js";

export const ANNOUNCEMENTS_REPOSITORY = Symbol("ANNOUNCEMENTS_REPOSITORY");

export type SaveAnnouncementInput = {
  clubId: string;
  authorUserId: string;
  audienceType: string;
  audienceRef: string;
  body: string;
};

export interface AnnouncementsRepository {
  save(
    databaseName: string,
    input: SaveAnnouncementInput,
  ): Promise<AnnouncementEntity>;
  listByClubId(
    databaseName: string,
    clubId: string,
  ): Promise<AnnouncementEntity[]>;
}
