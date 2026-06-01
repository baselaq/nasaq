import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { ClubsService } from "../clubs/clubs.service.js";

export type TenantScope = {
  clubId: string;
  databaseName: string;
};

@Injectable()
export class TenantScopeService {
  constructor(@Inject(ClubsService) private readonly clubsService: ClubsService) {}

  async resolve(clubId: string): Promise<TenantScope> {
    const club = await this.clubsService.findById(clubId);
    if (!club?.databaseName) {
      throw new NotFoundException({
        code: "club_not_found",
        message: "Club tenant database is not ready",
      });
    }

    return {
      clubId,
      databaseName: club.databaseName,
    };
  }
}
