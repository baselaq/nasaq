import {
  ForbiddenException,
  Inject,
  Injectable,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { CoachTeamAssignmentEntity } from "../coaches/entities/coach-team-assignment.entity.js";
import type { AuthUser } from "../shared/types/auth-user.types.js";

@Injectable()
export class RbacService {
  constructor(
    @InjectRepository(CoachTeamAssignmentEntity)
    private readonly assignmentRepository: Repository<CoachTeamAssignmentEntity>,
  ) {}

  async listCoachTeamIds(userId: string, clubId: string): Promise<string[]> {
    const rows = await this.assignmentRepository.find({
      where: { userId, clubId },
      select: { teamId: true },
    });
    return rows.map((row) => row.teamId);
  }

  async assertCoachCanAccessTeam(
    user: AuthUser,
    clubId: string,
    teamId: string | null | undefined,
  ): Promise<void> {
    if (user.role !== "coach") {
      return;
    }

    if (!teamId) {
      throw new ForbiddenException({
        code: "coach_team_required",
        message: "Coach must specify a team for this action",
      });
    }

    const allowed = await this.assignmentRepository.exist({
      where: { userId: user.sub, clubId, teamId },
    });

    if (!allowed) {
      throw new ForbiddenException({
        code: "coach_team_forbidden",
        message: "Coach is not assigned to this team",
      });
    }
  }

  async assertCoachCanAccessEvent(
    user: AuthUser,
    clubId: string,
    eventTeamId: string | null,
  ): Promise<void> {
    if (user.role !== "coach") {
      return;
    }

    if (!eventTeamId) {
      throw new ForbiddenException({
        code: "coach_event_forbidden",
        message: "Coach cannot access club-wide events",
      });
    }

    await this.assertCoachCanAccessTeam(user, clubId, eventTeamId);
  }

  filterTeamIdsForCoach(
    user: AuthUser,
    assignedTeamIds: string[],
    requestedTeamId?: string,
  ): string[] | undefined {
    if (user.role !== "coach") {
      return requestedTeamId ? [requestedTeamId] : undefined;
    }

    if (requestedTeamId) {
      if (!assignedTeamIds.includes(requestedTeamId)) {
        throw new ForbiddenException({
          code: "coach_team_forbidden",
          message: "Coach is not assigned to this team",
        });
      }
      return [requestedTeamId];
    }

    return assignedTeamIds;
  }
}
