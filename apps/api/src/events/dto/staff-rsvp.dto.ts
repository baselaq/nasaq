import { IsIn, IsUUID } from "class-validator";
import type { RsvpStatus } from "../entities/rsvp.entity.js";

export class StaffRsvpDto {
  @IsUUID("4")
  memberId!: string;

  @IsIn(["going", "not_going", "maybe", "no_response"])
  status!: RsvpStatus;
}
