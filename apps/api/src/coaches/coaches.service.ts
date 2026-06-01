import {
  BadRequestException,
  Inject,
  Injectable,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { In, Repository } from "typeorm";
import { ClubMembershipEntity } from "../clubs/entities/club-membership.entity.js";
import { TenantScopeService } from "../clubs/tenant-scope.service.js";
import { UserEntity } from "../users/entities/user.entity.js";
import { UsersService } from "../users/users.service.js";
import {
  TEAMS_REPOSITORY,
  type TeamsRepository,
} from "../teams/repositories/teams.repository.interface.js";
import { CoachTeamAssignmentEntity } from "./entities/coach-team-assignment.entity.js";
import type { InviteCoachDto } from "./dto/invite-coach.dto.js";

@Injectable()
export class CoachesService {
  constructor(
    @Inject(UsersService) private readonly usersService: UsersService,
    @Inject(TenantScopeService)
    private readonly tenantScopeService: TenantScopeService,
    @Inject(TEAMS_REPOSITORY)
    private readonly teamsRepository: TeamsRepository,
    @InjectRepository(ClubMembershipEntity)
    private readonly membershipRepository: Repository<ClubMembershipEntity>,
    @InjectRepository(CoachTeamAssignmentEntity)
    private readonly assignmentRepository: Repository<CoachTeamAssignmentEntity>,
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
  ) {}

  async invite(clubId: string, body: InviteCoachDto): Promise<CoachTeamAssignmentEntity[]> {
    const scope = await this.tenantScopeService.resolve(clubId);
    const uniqueTeamIds = [...new Set(body.teamIds)];

    for (const teamId of uniqueTeamIds) {
      const team = await this.teamsRepository.findByIdAndClubId(
        scope.databaseName,
        teamId,
        scope.clubId,
      );
      if (!team) {
        throw new BadRequestException({
          code: "invalid_team",
          message: "One or more teams do not belong to this club",
        });
      }
    }

    const user = await this.usersService.findOrCreateByPhone(body.phone.trim());

    const existingMembership = await this.membershipRepository.findOne({
      where: { userId: user.id, clubId },
    });

    if (existingMembership && existingMembership.role === "admin") {
      throw new BadRequestException({
        code: "user_is_admin",
        message: "User is already an admin for this club",
      });
    }

    if (!existingMembership) {
      await this.membershipRepository.save({
        userId: user.id,
        clubId,
        role: "coach",
        isSuperAdmin: false,
        status: "active",
      });
    } else if (existingMembership.role !== "coach") {
      existingMembership.role = "coach";
      existingMembership.status = "active";
      await this.membershipRepository.save(existingMembership);
    }

    const assignments: CoachTeamAssignmentEntity[] = [];

    for (const teamId of uniqueTeamIds) {
      const existing = await this.assignmentRepository.findOne({
        where: { userId: user.id, teamId },
      });

      if (existing) {
        assignments.push(existing);
        continue;
      }

      assignments.push(
        await this.assignmentRepository.save({
          clubId,
          userId: user.id,
          teamId,
        }),
      );
    }

    return assignments;
  }

  async list(clubId: string) {
    const memberships = await this.membershipRepository.find({
      where: { clubId, role: "coach", status: "active" },
    });

    if (memberships.length === 0) {
      return [];
    }

    const userIds = memberships.map((membership) => membership.userId);
    const users = await this.userRepository.find({
      where: { id: In(userIds) },
    });
    const userById = new Map(users.map((user) => [user.id, user]));

    const assignments = await this.assignmentRepository.find({
      where: { clubId, userId: In(userIds) },
    });

    const teamIdsByUser = new Map<string, string[]>();
    for (const assignment of assignments) {
      const current = teamIdsByUser.get(assignment.userId) ?? [];
      current.push(assignment.teamId);
      teamIdsByUser.set(assignment.userId, current);
    }

    return memberships.map((membership) => {
      const user = userById.get(membership.userId);
      return {
        userId: membership.userId,
        phone: user?.phone ?? "",
        teamIds: teamIdsByUser.get(membership.userId) ?? [],
      };
    });
  }
}
