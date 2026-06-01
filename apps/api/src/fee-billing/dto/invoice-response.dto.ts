import { Expose } from "class-transformer";
import type { InvoiceEntity } from "../entities/invoice.entity.js";

@Expose()
export class InvoiceResponseDto {
  @Expose()
  id!: string;

  @Expose({ name: "clubId" })
  clubId!: string;

  @Expose({ name: "memberId" })
  memberId!: string;

  @Expose({ name: "feeTypeId" })
  feeTypeId!: string;

  @Expose({ name: "amountJod" })
  amountJod!: string;

  @Expose()
  status!: string;

  @Expose({ name: "dueDate" })
  dueDate!: string;

  @Expose({ name: "referenceCode" })
  referenceCode!: string;

  @Expose({ name: "markedPaidAt" })
  markedPaidAt!: string | null;

  @Expose({ name: "confirmedAt" })
  confirmedAt!: string | null;

  static fromEntity(entity: InvoiceEntity): InvoiceResponseDto {
    const dto = new InvoiceResponseDto();
    dto.id = entity.id;
    dto.clubId = entity.clubId;
    dto.memberId = entity.memberId;
    dto.feeTypeId = entity.feeTypeId;
    dto.amountJod = entity.amountJod;
    dto.status = entity.status;
    dto.dueDate = entity.dueDate;
    dto.referenceCode = entity.referenceCode;
    dto.markedPaidAt = entity.markedPaidAt?.toISOString() ?? null;
    dto.confirmedAt = entity.confirmedAt?.toISOString() ?? null;
    return dto;
  }
}
