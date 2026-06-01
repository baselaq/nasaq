import { Module } from "@nestjs/common";
import { ClubsModule } from "../clubs/clubs.module.js";
import { EventsModule } from "../events/events.module.js";
import { MembersModule } from "../members/members.module.js";
import { SyncController } from "./sync.controller.js";
import { SyncService } from "./sync.service.js";

@Module({
  imports: [ClubsModule, MembersModule, EventsModule],
  controllers: [SyncController],
  providers: [SyncService],
})
export class SyncModule {}
