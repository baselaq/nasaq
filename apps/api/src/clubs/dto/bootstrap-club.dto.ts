import { IsString, MinLength } from "class-validator";

export class BootstrapClubDto {
  @IsString()
  @MinLength(2)
  name!: string;
}
