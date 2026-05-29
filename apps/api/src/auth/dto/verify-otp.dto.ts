import { IsString, Length, Matches } from "class-validator";

export class VerifyOtpDto {
  @IsString()
  @Matches(/^\+9627\d{8}$/, {
    message: "Phone must be a valid Jordan mobile number (+9627XXXXXXXX)",
  })
  phone!: string;

  @IsString()
  @Length(6, 6)
  code!: string;
}
