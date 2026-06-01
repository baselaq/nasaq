import type { ClubEntity, ClubPlan } from "../entities/club.entity.js";
import type { ClubStatus } from "../types/club-status.js";

export type ClubSummary = {
  id: string;
  name: string;
  slug: string;
  status: ClubStatus;
  plan: string;
  memberCount: number;
  teamCount: number;
  createdAt: string;
};

export type ClubPickerResult = {
  slug: string;
  name: string;
  city: string | null;
  logoUrl: string | null;
};

export interface ClubsRepository {
  findById(id: string): Promise<ClubEntity | null>;
  findBySlug(slug: string): Promise<ClubEntity | null>;
  findByNameInsensitive(name: string): Promise<ClubEntity | null>;
  findByInviteCode(code: string): Promise<ClubEntity | null>;
  slugExists(slug: string): Promise<boolean>;
  findAllSummaries(search?: string, statuses?: ClubStatus[]): Promise<ClubSummary[]>;
  searchPicker(query: string): Promise<ClubPickerResult[]>;
  save(club: Partial<ClubEntity> & { name: string; slug: string }): Promise<ClubEntity>;
  updateClub(id: string, patch: Partial<ClubEntity>): Promise<ClubEntity | null>;
  updateSettings(
    id: string,
    settings: Record<string, unknown>,
  ): Promise<ClubEntity | null>;
}

export const CLUBS_REPOSITORY = Symbol("CLUBS_REPOSITORY");
