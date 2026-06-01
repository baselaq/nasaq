import { Body, Controller, HttpCode, HttpStatus, Inject, Post } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { Public } from "../shared/decorators/public.decorator.js";
import { UsersService } from "../users/users.service.js";
import { OwnerLoginDto } from "./dto/owner-login.dto.js";

@Controller("owner")
export class OwnerController {
  constructor(@Inject(UsersService) private readonly usersService: UsersService) {}

  @Public()
  @Post("login")
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: 900_000 } })
  login(@Body() body: OwnerLoginDto): Promise<{ accessToken: string }> {
    return this.usersService.loginOwner(body.password);
  }
}
