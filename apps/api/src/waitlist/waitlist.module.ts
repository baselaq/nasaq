import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AuthModule } from "../auth/auth.module.js";
import { ClubsModule } from "../clubs/clubs.module.js";
import { WaitlistEntryEntity } from "./entities/waitlist-entry.entity.js";
import { WaitlistService } from "./waitlist.service.js";

@Module({
  imports: [
    TypeOrmModule.forFeature([WaitlistEntryEntity]),
    ClubsModule,
    AuthModule,
  ],
  providers: [WaitlistService],
  exports: [WaitlistService],
})
export class WaitlistModule {}
