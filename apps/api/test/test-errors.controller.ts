import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Post,
} from "@nestjs/common";
import { IsString, MinLength } from "class-validator";
import { Public } from "../src/shared/decorators/public.decorator.js";
import { TierLimitReachedException } from "../src/shared/exceptions/domain.exception.js";

class ValidationTestDto {
  @IsString()
  @MinLength(2)
  name!: string;
}

@Controller("test-errors")
export class TestErrorsController {
  @Public()
  @Post("validate")
  validate(@Body() body: ValidationTestDto): { ok: true; name: string } {
    return { ok: true, name: body.name };
  }

  @Public()
  @Get("not-found")
  notFound(): never {
    throw new NotFoundException({
      code: "not_found",
      message: "Resource not found",
    });
  }

  @Public()
  @Get("domain")
  domain(): never {
    throw new TierLimitReachedException();
  }

  @Public()
  @Get("unknown")
  unknown(): never {
    throw new Error("unexpected");
  }
}
