import { IsArray, IsString, IsUUID, MaxLength, MinLength } from "class-validator";

export class InviteCoachDto {
  @IsString()
  @MinLength(8)
  @MaxLength(20)
  phone!: string;

  @IsArray()
  @IsUUID("4", { each: true })
  teamIds!: string[];
}
