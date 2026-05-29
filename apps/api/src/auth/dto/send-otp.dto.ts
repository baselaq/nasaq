import { IsString, Matches } from "class-validator";

export class SendOtpDto {
  @IsString()
  @Matches(/^\+9627\d{8}$/, {
    message: "Phone must be a valid Jordan mobile number (+9627XXXXXXXX)",
  })
  phone!: string;
}
