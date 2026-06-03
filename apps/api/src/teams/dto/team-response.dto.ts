import { ApiProperty } from "@nestjs/swagger";
import { Expose } from "class-transformer";
import type { TeamEntity } from "../entities/team.entity.js";

@Expose()
export class TeamResponseDto {
  @ApiProperty()
  @Expose()
  id!: string;

  @Expose({ name: "clubId" })
  clubId!: string;

  @Expose()
  name!: string;

  static fromEntity(team: TeamEntity): TeamResponseDto {
    const dto = new TeamResponseDto();
    dto.id = team.id;
    dto.clubId = team.clubId;
    dto.name = team.name;
    return dto;
  }
}
