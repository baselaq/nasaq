import { Body, Controller, HttpCode, Inject, Post } from "@nestjs/common";
import { IsIn, IsOptional, IsString, MinLength } from "class-validator";
import { ActiveClubId } from "../shared/decorators/active-club-id.decorator.js";
import { CurrentUser } from "../shared/decorators/current-user.decorator.js";
import type { AuthUser } from "../shared/types/auth-user.types.js";
import type { PushPlatform } from "./entities/push-device.entity.js";
import { PushService } from "./push.service.js";

class RegisterDeviceDto {
  @IsString()
  @MinLength(8)
  deviceToken!: string;

  @IsOptional()
  @IsIn(["ios", "android", "unknown"])
  platform?: PushPlatform;
}

@Controller("push")
export class PushController {
  constructor(@Inject(PushService) private readonly pushService: PushService) {}

  @Post("register-device")
  @HttpCode(200)
  registerDevice(
    @ActiveClubId() clubId: string,
    @CurrentUser() user: AuthUser,
    @Body() body: RegisterDeviceDto,
  ) {
    return this.pushService.registerDevice({
      clubId,
      userId: user.sub,
      deviceToken: body.deviceToken,
      platform: body.platform,
    });
  }
}
