import { IsIn, IsUUID } from "class-validator";
import type { RsvpStatus } from "../entities/rsvp.entity.js";

export class CreateRsvpLinkDto {
  @IsUUID("4")
  memberId!: string;
}

export class PublicRsvpPatchDto {
  @IsIn(["going", "not_going", "maybe"])
  status!: RsvpStatus;
}
