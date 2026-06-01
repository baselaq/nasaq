import { Module } from "@nestjs/common";
import { ClubsModule } from "../clubs/clubs.module.js";
import { MembersModule } from "../members/members.module.js";
import { RbacModule } from "../rbac/rbac.module.js";
import { AuthModule } from "../auth/auth.module.js";
import { PushModule } from "../push/push.module.js";
import { EventsController } from "./events.controller.js";
import { EventsPublicController } from "./events-public.controller.js";
import { EventsService } from "./events.service.js";
import { EVENTS_REPOSITORY } from "./repositories/events.repository.interface.js";
import { TypeOrmEventsRepository } from "./repositories/typeorm-events.repository.js";

@Module({
  imports: [ClubsModule, MembersModule, RbacModule, AuthModule, PushModule],
  controllers: [EventsController, EventsPublicController],
  providers: [
    EventsService,
    { provide: EVENTS_REPOSITORY, useClass: TypeOrmEventsRepository },
  ],
  exports: [EventsService, EVENTS_REPOSITORY],
})
export class EventsModule {}
