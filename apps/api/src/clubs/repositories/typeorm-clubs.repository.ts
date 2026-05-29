import { Inject, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ClubEntity, type ClubPlan } from "../entities/club.entity.js";
import type { ClubsRepository } from "./clubs.repository.interface.js";

@Injectable()
export class TypeOrmClubsRepository implements ClubsRepository {
  constructor(
    @InjectRepository(ClubEntity)
    private readonly repository: Repository<ClubEntity>,
  ) {}

  findById(id: string): Promise<ClubEntity | null> {
    return this.repository.findOne({ where: { id } });
  }

  save(
    club: Partial<ClubEntity> & { name: string; plan?: ClubPlan },
  ): Promise<ClubEntity> {
    return this.repository.save(club);
  }
}
