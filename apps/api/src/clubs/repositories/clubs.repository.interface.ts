import type { ClubEntity, ClubPlan } from "../entities/club.entity.js";

export interface ClubsRepository {
  findById(id: string): Promise<ClubEntity | null>;
  save(club: Partial<ClubEntity> & { name: string; plan?: ClubPlan }): Promise<ClubEntity>;
}

export const CLUBS_REPOSITORY = Symbol("CLUBS_REPOSITORY");
