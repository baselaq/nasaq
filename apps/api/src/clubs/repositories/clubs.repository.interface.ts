import type { ClubEntity, ClubPlan } from "../entities/club.entity.js";

export type ClubSummary = {
  id: string;
  name: string;
  plan: string;
  memberCount: number;
  teamCount: number;
  createdAt: string;
};

export interface ClubsRepository {
  findById(id: string): Promise<ClubEntity | null>;
  findAllSummaries(search?: string): Promise<ClubSummary[]>;
  save(club: Partial<ClubEntity> & { name: string; plan?: ClubPlan }): Promise<ClubEntity>;
  updateSettings(
    id: string,
    settings: Record<string, unknown>,
  ): Promise<ClubEntity | null>;
}

export const CLUBS_REPOSITORY = Symbol("CLUBS_REPOSITORY");
