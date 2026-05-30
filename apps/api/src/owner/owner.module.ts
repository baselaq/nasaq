import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module.js";
import { UsersModule } from "../users/users.module.js";
import { OwnerController } from "./owner.controller.js";

@Module({
  imports: [UsersModule, AuthModule],
  controllers: [OwnerController],
})
export class OwnerModule {}
