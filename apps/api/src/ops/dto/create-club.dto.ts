import { IsOptional, IsString, MaxLength, MinLength } from "class-validator";

export class CreateClubDto {
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name!: string;

  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(32)
  slug?: string;
}
