import { IsIn, IsOptional, IsString, IsUUID } from "class-validator";
import type { MemberStatus } from "../entities/member.entity.js";

export class ListMembersQueryDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  sport?: string;

  @IsOptional()
  @IsUUID()
  teamId?: string;

  @IsOptional()
  @IsIn(["active", "inactive", "pending"])
  status?: MemberStatus;
}
