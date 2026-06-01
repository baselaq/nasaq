import { IsOptional, IsString, MaxLength } from "class-validator";

export class ClubPickerSearchQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(80)
  q?: string;
}
