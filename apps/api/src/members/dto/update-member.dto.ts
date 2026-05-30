import {
  IsArray,
  IsDateString,
  IsIn,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from "class-validator";
import type { MemberStatus } from "../entities/member.entity.js";

export class UpdateMemberDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name?: string;

  @IsOptional()
  @IsDateString()
  dob?: string;

  @IsOptional()
  @IsString()
  @MinLength(8)
  @MaxLength(20)
  contactPhone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  guardianPhone?: string | null;

  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(60)
  sport?: string;

  @IsOptional()
  @IsIn(["active", "inactive", "pending"])
  status?: MemberStatus;

  @IsOptional()
  @IsArray()
  @IsUUID("4", { each: true })
  teamIds?: string[];
}
