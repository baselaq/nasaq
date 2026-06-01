import type { TeamEntity } from "../entities/team.entity.js";

export const TEAMS_REPOSITORY = Symbol("TEAMS_REPOSITORY");

export interface TeamsRepository {
  countByClubId(databaseName: string, clubId: string): Promise<number>;
  findByClubId(databaseName: string, clubId: string): Promise<TeamEntity[]>;
  findByIdAndClubId(
    databaseName: string,
    id: string,
    clubId: string,
  ): Promise<TeamEntity | null>;
  save(
    databaseName: string,
    team: { clubId: string; name: string },
  ): Promise<TeamEntity>;
  updateName(
    databaseName: string,
    id: string,
    clubId: string,
    name: string,
  ): Promise<TeamEntity | null>;
  deleteByIdAndClubId(
    databaseName: string,
    id: string,
    clubId: string,
  ): Promise<boolean>;
}
