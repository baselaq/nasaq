import { Expose } from "class-transformer";
import type { FeeTypeEntity } from "../entities/fee-type.entity.js";

@Expose()
export class FeeTypeResponseDto {
  @Expose()
  id!: string;

  @Expose({ name: "clubId" })
  clubId!: string;

  @Expose()
  name!: string;

  @Expose({ name: "defaultAmountJod" })
  defaultAmountJod!: string;

  static fromEntity(entity: FeeTypeEntity): FeeTypeResponseDto {
    const dto = new FeeTypeResponseDto();
    dto.id = entity.id;
    dto.clubId = entity.clubId;
    dto.name = entity.name;
    dto.defaultAmountJod = entity.defaultAmountJod;
    return dto;
  }
}
