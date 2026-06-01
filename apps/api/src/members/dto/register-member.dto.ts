import {
  IsDateString,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from "class-validator";

export class RegisterMemberDto {
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name!: string;

  @IsDateString()
  dob!: string;

  @IsString()
  @MinLength(8)
  @MaxLength(20)
  contactPhone!: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  guardianPhone?: string | null;

  @IsString()
  @MinLength(2)
  @MaxLength(60)
  sport!: string;
}
