import { IsIn, IsOptional } from "class-validator";

export class ListWaitlistQueryDto {
  @IsOptional()
  @IsIn(["pending", "approved", "rejected"])
  status?: "pending" | "approved" | "rejected";
}
