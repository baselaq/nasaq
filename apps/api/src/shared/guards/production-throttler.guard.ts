import { Inject, Injectable } from "@nestjs/common";
import type { ExecutionContext } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Reflector } from "@nestjs/core";
import {
  ThrottlerGuard,
  getOptionsToken,
  getStorageToken,
  type ThrottlerModuleOptions,
  type ThrottlerStorage,
} from "@nestjs/throttler";

@Injectable()
export class ProductionThrottlerGuard extends ThrottlerGuard {
  constructor(
    @Inject(getOptionsToken()) options: ThrottlerModuleOptions,
    @Inject(getStorageToken()) storageService: ThrottlerStorage,
    reflector: Reflector,
    @Inject(ConfigService) private readonly configService: ConfigService,
  ) {
    super(options, storageService, reflector);
  }

  canActivate(context: ExecutionContext): Promise<boolean> {
    const isProduction =
      this.configService.get<boolean>("app.isProduction") ?? false;

    if (!isProduction) {
      return Promise.resolve(true);
    }

    return super.canActivate(context);
  }
}
