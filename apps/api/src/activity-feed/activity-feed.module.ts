import { Module } from "@nestjs/common";
import { ClubsModule } from "../clubs/clubs.module.js";
import { ActivityFeedListener } from "./activity-feed.listener.js";
import { ActivityFeedController } from "./activity-feed.controller.js";
import { ActivityFeedService } from "./activity-feed.service.js";
import { ACTIVITY_FEED_REPOSITORY } from "./repositories/activity-feed.repository.interface.js";
import { TypeOrmActivityFeedRepository } from "./repositories/typeorm-activity-feed.repository.js";

@Module({
  imports: [ClubsModule],
  controllers: [ActivityFeedController],
  providers: [
    ActivityFeedService,
    ActivityFeedListener,
    { provide: ACTIVITY_FEED_REPOSITORY, useClass: TypeOrmActivityFeedRepository },
  ],
  exports: [ActivityFeedService],
})
export class ActivityFeedModule {}
