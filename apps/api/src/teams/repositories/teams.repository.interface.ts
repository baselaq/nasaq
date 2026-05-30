import type { TeamEntity } from "../entities/team.entity.js";

export const TEAMS_REPOSITORY = Symbol("TEAMS_REPOSITORY");

export interface TeamsRepository {
  countByClubId(clubId: string): Promise<number>;
  findByClubId(clubId: string): Promise<TeamEntity[]>;
  findByIdAndClubId(id: string, clubId: string): Promise<TeamEntity | null>;
  save(team: { clubId: string; name: string }): Promise<TeamEntity>;
  updateName(id: string, clubId: string, name: string): Promise<TeamEntity | null>;
  deleteByIdAndClubId(id: string, clubId: string): Promise<boolean>;
}
