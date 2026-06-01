import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { CoachTeamAssignmentEntity } from "../coaches/entities/coach-team-assignment.entity.js";
import { RbacService } from "./rbac.service.js";

@Module({
  imports: [TypeOrmModule.forFeature([CoachTeamAssignmentEntity])],
  providers: [RbacService],
  exports: [RbacService],
})
export class RbacModule {}
