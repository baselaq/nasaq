import { Inject, Injectable } from "@nestjs/common";
import type { ClubEntity, ClubPlan } from "./entities/club.entity.js";
import {
  CLUBS_REPOSITORY,
  type ClubSummary,
  type ClubsRepository,
} from "./repositories/clubs.repository.interface.js";

@Injectable()
export class ClubsService {
  constructor(
    @Inject(CLUBS_REPOSITORY)
    private readonly clubsRepository: ClubsRepository,
  ) {}

  findById(id: string): Promise<ClubEntity | null> {
    return this.clubsRepository.findById(id);
  }

  create(name: string, plan: ClubPlan = "free"): Promise<ClubEntity> {
    return this.clubsRepository.save({ name, plan, settings: {} });
  }

  updateSettings(
    id: string,
    settings: Record<string, unknown>,
  ): Promise<ClubEntity | null> {
    return this.clubsRepository.updateSettings(id, settings);
  }

  listSummaries(search?: string): Promise<ClubSummary[]> {
    return this.clubsRepository.findAllSummaries(search);
  }
}
