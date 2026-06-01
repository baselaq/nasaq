import { IsString, Matches } from "class-validator";

export class AssignSuperAdminDto {
  @IsString()
  @Matches(/^\+962\d{8,9}$/)
  phone!: string;
}
