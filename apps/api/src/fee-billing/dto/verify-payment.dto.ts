import { IsString, Length, Matches } from "class-validator";

export class VerifyPaymentDto {
  @IsString()
  @Length(4, 4)
  @Matches(/^\d{4}$/)
  phoneLast4!: string;
}
