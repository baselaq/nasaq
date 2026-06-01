import type { ClubStatus } from "../../clubs/types/club-status.js";

export type ClubContext = {
  clubId: string;
  slug: string;
  status: ClubStatus;
  databaseName: string;
};

export type RequestWithClubContext = {
  clubContext?: ClubContext;
  isPlatformHost?: boolean;
};
