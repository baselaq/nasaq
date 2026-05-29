import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from "@nestjs/common";
import type { Request, Response } from "express";
import { DomainException } from "../exceptions/domain.exception.js";

interface ErrorBody {
  code: string;
  message: string;
  metadata?: Record<string, unknown>;
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const body = this.toErrorBody(exception);

    if (body.code === "internal_server_error") {
      this.logger.error(
        `${request.method} ${request.url}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    response.status(this.toStatus(exception)).json({ error: body });
  }

  private toStatus(exception: unknown): number {
    if (exception instanceof HttpException) {
      return exception.getStatus();
    }

    return HttpStatus.INTERNAL_SERVER_ERROR;
  }

  private toErrorBody(exception: unknown): ErrorBody {
    if (exception instanceof DomainException) {
      return {
        code: exception.code,
        message: exception.message,
        ...(exception.metadata ? { metadata: exception.metadata } : {}),
      };
    }

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const raw = exception.getResponse();

      if (typeof raw === "string") {
        return {
          code: this.statusToCode(status),
          message: raw,
        };
      }

      if (typeof raw === "object" && raw !== null) {
        const payload = raw as Record<string, unknown>;
        const messages = payload.message;

        if (Array.isArray(messages)) {
          return {
            code: "validation_failed",
            message: "Validation failed",
            metadata: { fields: messages },
          };
        }

        return {
          code:
            typeof payload.code === "string"
              ? payload.code
              : this.statusToCode(status),
          message:
            typeof payload.message === "string"
              ? payload.message
              : exception.message,
          ...(typeof payload.metadata === "object" && payload.metadata !== null
            ? { metadata: payload.metadata as Record<string, unknown> }
            : {}),
        };
      }
    }

    return {
      code: "internal_server_error",
      message: "Internal server error",
    };
  }

  private statusToCode(status: number): string {
    switch (status) {
      case HttpStatus.BAD_REQUEST:
        return "bad_request";
      case HttpStatus.UNAUTHORIZED:
        return "unauthorized";
      case HttpStatus.FORBIDDEN:
        return "forbidden";
      case HttpStatus.NOT_FOUND:
        return "not_found";
      case HttpStatus.TOO_MANY_REQUESTS:
        return "rate_limit_exceeded";
      default:
        return "internal_server_error";
    }
  }
}
