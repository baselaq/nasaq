import type { MemberEntity } from "../entities/member.entity.js";

export class MemberResponseDto {
  id!: string;
  clubId!: string;
  name!: string;
  dob!: string;
  contactPhone!: string;
  guardianPhone!: string | null;
  sport!: string;
  status!: MemberEntity["status"];
  teamIds!: string[];
  createdAt!: string;

  static fromEntity(entity: MemberEntity): MemberResponseDto {
    return {
      id: entity.id,
      clubId: entity.clubId,
      name: entity.name,
      dob: entity.dob,
      contactPhone: entity.contactPhone,
      guardianPhone: entity.guardianPhone,
      sport: entity.sport,
      status: entity.status,
      teamIds: entity.teams?.map((team) => team.id) ?? [],
      createdAt: entity.createdAt.toISOString(),
    };
  }
}
