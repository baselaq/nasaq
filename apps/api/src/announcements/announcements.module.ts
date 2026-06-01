import { Module } from "@nestjs/common";
import { ClubsModule } from "../clubs/clubs.module.js";
import { RbacModule } from "../rbac/rbac.module.js";
import { AnnouncementsController } from "./announcements.controller.js";
import { AnnouncementsService } from "./announcements.service.js";

@Module({
  imports: [ClubsModule, RbacModule],
  controllers: [AnnouncementsController],
  providers: [AnnouncementsService],
  exports: [AnnouncementsService],
})
export class AnnouncementsModule {}
