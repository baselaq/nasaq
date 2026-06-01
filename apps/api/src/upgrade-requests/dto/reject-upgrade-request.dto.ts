import { IsOptional, IsString, MaxLength } from "class-validator";

export class RejectUpgradeRequestDto {
  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}
