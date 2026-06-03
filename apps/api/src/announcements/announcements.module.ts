import { Module } from "@nestjs/common";
import { ActivityFeedModule } from "../activity-feed/activity-feed.module.js";
import { ClubsModule } from "../clubs/clubs.module.js";
import { RbacModule } from "../rbac/rbac.module.js";
import { AnnouncementsController } from "./announcements.controller.js";
import { AnnouncementsService } from "./announcements.service.js";
import { ANNOUNCEMENTS_REPOSITORY } from "./repositories/announcements.repository.interface.js";
import { TypeOrmAnnouncementsRepository } from "./repositories/typeorm-announcements.repository.js";

@Module({
  imports: [ClubsModule, RbacModule, ActivityFeedModule],
  controllers: [AnnouncementsController],
  providers: [
    AnnouncementsService,
    {
      provide: ANNOUNCEMENTS_REPOSITORY,
      useClass: TypeOrmAnnouncementsRepository,
    },
  ],
  exports: [AnnouncementsService],
})
export class AnnouncementsModule {}
