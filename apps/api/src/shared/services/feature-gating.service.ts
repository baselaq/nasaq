import { Inject, Injectable } from "@nestjs/common";
import { featureEnabled, type Feature } from "@nasaq/domain";
import { ClubsService } from "../../clubs/clubs.service.js";
import { FeatureNotEnabledException } from "../exceptions/domain.exception.js";

@Injectable()
export class FeatureGatingService {
  constructor(@Inject(ClubsService) private readonly clubsService: ClubsService) {}

  async assertFeatureEnabled(clubId: string, feature: Feature): Promise<void> {
    const club = await this.clubsService.findById(clubId);
    if (!club) {
      throw new FeatureNotEnabledException(feature);
    }

    const enabled = featureEnabled(
      { plan: club.plan, memberCount: 0, teamCount: 0 },
      feature,
    );

    if (!enabled) {
      throw new FeatureNotEnabledException(feature);
    }
  }
}
