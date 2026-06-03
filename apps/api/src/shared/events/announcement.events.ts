export const ANNOUNCEMENT_PUBLISHED_EVENT = "announcement.published";

export type AnnouncementPublishedEvent = {
  clubId: string;
  announcementId: string;
  audienceType: string;
  audienceRef: string;
};
