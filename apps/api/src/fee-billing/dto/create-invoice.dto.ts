import {
  IsArray,
  IsDateString,
  IsNumber,
  IsOptional,
  IsPositive,
  IsUUID,
} from "class-validator";

export class CreateInvoiceDto {
  @IsUUID()
  feeTypeId!: string;

  @IsUUID()
  memberId!: string;

  @IsDateString()
  dueDate!: string;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  amountJod?: number;
}

export class BulkAssignInvoicesDto {
  @IsUUID()
  feeTypeId!: string;

  @IsUUID()
  teamId!: string;

  @IsDateString()
  dueDate!: string;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  amountJod?: number;

  @IsOptional()
  @IsArray()
  @IsUUID("4", { each: true })
  memberIds?: string[];
}
