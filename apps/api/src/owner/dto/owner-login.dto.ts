import { IsString, MinLength } from "class-validator";

export class OwnerLoginDto {
  @IsString()
  @MinLength(8)
  password!: string;
}
