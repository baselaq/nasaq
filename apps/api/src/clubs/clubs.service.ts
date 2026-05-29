import { Inject, Injectable } from "@nestjs/common";
import type { ClubEntity, ClubPlan } from "./entities/club.entity.js";
import {
  CLUBS_REPOSITORY,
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
}
