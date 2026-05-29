import { Body, Controller, HttpCode, Inject, Post } from "@nestjs/common";
import { Public } from "../shared/decorators/public.decorator.js";
import { SendOtpDto } from "./dto/send-otp.dto.js";
import { VerifyOtpDto } from "./dto/verify-otp.dto.js";
import { OtpService } from "./otp.service.js";

@Controller("auth/otp")
export class OtpController {
  constructor(@Inject(OtpService) private readonly otpService: OtpService) {}

  @Public()
  @Post("send")
  @HttpCode(200)
  async sendOtp(@Body() body: SendOtpDto): Promise<{ ok: true }> {
    await this.otpService.sendOtp(body.phone);
    return { ok: true };
  }

  @Public()
  @Post("verify")
  @HttpCode(200)
  verifyOtp(@Body() body: VerifyOtpDto) {
    return this.otpService.verifyOtp(body.phone, body.code);
  }
}
