import { Global, Module } from "@nestjs/common";
import { ClubsModule } from "../clubs/clubs.module.js";
import { ActivityFeedController } from "./activity-feed.controller.js";
import { ActivityFeedService } from "./activity-feed.service.js";

@Global()
@Module({
  imports: [ClubsModule],
  controllers: [ActivityFeedController],
  providers: [ActivityFeedService],
  exports: [ActivityFeedService],
})
export class ActivityFeedModule {}
