import {
  IsBoolean,
  IsIn,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  MinLength,
} from "class-validator";

export class UpdateClubProfileDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name?: string;

  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(32)
  slug?: string;

  @IsOptional()
  @IsIn(["free", "standard"])
  plan?: "free" | "standard";

  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  primarySport?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  city?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  cliqAlias?: string;

  @IsOptional()
  @IsBoolean()
  listedInPicker?: boolean;

  @IsOptional()
  @IsUrl()
  logoUrl?: string | null;
}
