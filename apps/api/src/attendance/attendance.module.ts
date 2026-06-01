import { Module } from "@nestjs/common";
import { ClubsModule } from "../clubs/clubs.module.js";
import { EventsModule } from "../events/events.module.js";
import { MembersModule } from "../members/members.module.js";
import { RbacModule } from "../rbac/rbac.module.js";
import { AttendanceController } from "./attendance.controller.js";
import { AttendanceService } from "./attendance.service.js";

@Module({
  imports: [ClubsModule, EventsModule, MembersModule, RbacModule],
  controllers: [AttendanceController],
  providers: [AttendanceService],
  exports: [AttendanceService],
})
export class AttendanceModule {}
