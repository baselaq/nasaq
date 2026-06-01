import { Global, Module } from "@nestjs/common";
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from "@nestjs/core";
import { ClassSerializerInterceptor } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { UserEntity } from "../users/entities/user.entity.js";
import { AllExceptionsFilter } from "./filters/all-exceptions.filter.js";
import { ClubTenancyGuard } from "./guards/club-tenancy.guard.js";
import { JwtAuthGuard } from "./guards/jwt-auth.guard.js";
import { OpsRoleGuard } from "./guards/ops-role.guard.js";
import { RolesGuard } from "./guards/roles.guard.js";
import { ShutdownService } from "./services/shutdown.service.js";

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([UserEntity])],
  providers: [
    ShutdownService,
    OpsRoleGuard,
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_GUARD, useClass: ClubTenancyGuard },
    { provide: APP_INTERCEPTOR, useClass: ClassSerializerInterceptor },
  ],
  exports: [ShutdownService, OpsRoleGuard],
})
export class SharedModule {}
