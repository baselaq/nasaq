import { IsIn, IsString } from "class-validator";
import { CHECKLIST_ITEM_IDS } from "../checklist.types.js";

export class DismissChecklistItemDto {
  @IsString()
  @IsIn(CHECKLIST_ITEM_IDS)
  itemId!: (typeof CHECKLIST_ITEM_IDS)[number];
}
