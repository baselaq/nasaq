import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { Controller, Get } from "@nestjs/common";
import { CurrentUser } from "../shared/decorators/current-user.decorator.js";
import type { AuthUser } from "../shared/types/auth-user.types.js";
import { MeResponseDto } from "./dto/me-response.dto.js";

@ApiTags("auth")
@ApiBearerAuth()
@Controller("me")
export class AuthController {
  @Get()
  getMe(@CurrentUser() user: AuthUser): MeResponseDto {
    return MeResponseDto.fromUser(user);
  }
}
