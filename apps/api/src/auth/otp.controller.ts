import { Body, Controller, HttpCode, Inject, Post, Req } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import type { Request } from "express";
import { Public } from "../shared/decorators/public.decorator.js";
import type { RequestWithClubContext } from "../shared/types/club-context.types.js";
import { SendOtpDto } from "./dto/send-otp.dto.js";
import { VerifyOtpDto } from "./dto/verify-otp.dto.js";
import { OtpService } from "./otp.service.js";

@Controller("auth/otp")
export class OtpController {
  constructor(@Inject(OtpService) private readonly otpService: OtpService) {}

  @Public()
  @Post("send")
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: 900_000 } })
  async sendOtp(@Body() body: SendOtpDto): Promise<{ ok: true }> {
    await this.otpService.sendOtp(body.phone);
    return { ok: true };
  }

  @Public()
  @Post("verify")
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: 900_000 } })
  verifyOtp(
    @Body() body: VerifyOtpDto,
    @Req() request: Request & RequestWithClubContext,
  ) {
    return this.otpService.verifyOtp(body.phone, body.code, request.clubContext);
  }
}
