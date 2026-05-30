import { IsOptional, IsString } from "class-validator";

export class OpsListClubsQueryDto {
  @IsOptional()
  @IsString()
  search?: string;
}
