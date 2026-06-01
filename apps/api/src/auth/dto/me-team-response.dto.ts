import { Expose } from "class-transformer";
import type { TeamEntity } from "../../teams/entities/team.entity.js";

@Expose()
export class MeTeamResponseDto {
  @Expose()
  id!: string;

  @Expose()
  name!: string;

  static fromEntity(team: TeamEntity): MeTeamResponseDto {
    const dto = new MeTeamResponseDto();
    dto.id = team.id;
    dto.name = team.name;
    return dto;
  }
}
