import { Global, Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AuthModule } from "../auth/auth.module.js";
import { UserEntity } from "./entities/user.entity.js";
import { UsersService } from "./users.service.js";

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([UserEntity]), AuthModule],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
