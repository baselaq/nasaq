import type { MemberEntity, MemberStatus } from "../entities/member.entity.js";

export const MEMBERS_REPOSITORY = Symbol("MEMBERS_REPOSITORY");

export type ListMembersFilters = {
  search?: string;
  sport?: string;
  teamId?: string;
  status?: MemberStatus;
};

export type SaveMemberInput = {
  clubId: string;
  name: string;
  dob: string;
  contactPhone: string;
  guardianPhone: string | null;
  sport: string;
  status: MemberStatus;
  teamIds: string[];
};

export type UpdateMemberInput = {
  name?: string;
  dob?: string;
  contactPhone?: string;
  guardianPhone?: string | null;
  sport?: string;
  status?: MemberStatus;
  teamIds?: string[];
};

export interface MembersRepository {
  countByClubId(clubId: string): Promise<number>;
  findByClubId(
    clubId: string,
    filters: ListMembersFilters,
  ): Promise<MemberEntity[]>;
  findByIdAndClubId(id: string, clubId: string): Promise<MemberEntity | null>;
  save(input: SaveMemberInput): Promise<MemberEntity>;
  update(
    id: string,
    clubId: string,
    input: UpdateMemberInput,
  ): Promise<MemberEntity | null>;
}
