import { HttpException, HttpStatus } from "@nestjs/common";

export class DomainException extends HttpException {
  constructor(
    public readonly code: string,
    message: string,
    status: HttpStatus = HttpStatus.BAD_REQUEST,
    public readonly metadata?: Record<string, unknown>,
  ) {
    super({ code, message, metadata }, status);
  }
}

export class TierLimitReachedException extends DomainException {
  constructor(message = "Plan limit reached") {
    super("tier_limit_reached", message, HttpStatus.FORBIDDEN, {
      upgradeCta: true,
    });
  }
}
