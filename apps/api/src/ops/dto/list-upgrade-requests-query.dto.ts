import { IsIn, IsOptional } from "class-validator";

export class ListUpgradeRequestsQueryDto {
  @IsOptional()
  @IsIn(["pending", "approved", "rejected"])
  status?: "pending" | "approved" | "rejected";
}
