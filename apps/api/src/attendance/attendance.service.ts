import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { TenantScopeService } from "../clubs/tenant-scope.service.js";
import { TenantConnectionService } from "../database/tenant-connection.service.js";
import {
  EVENTS_REPOSITORY,
  type EventsRepository,
} from "../events/repositories/events.repository.interface.js";
import { MembersService } from "../members/members.service.js";
import { FeatureGatingService } from "../shared/services/feature-gating.service.js";
import type { AuthUser } from "../shared/types/auth-user.types.js";
import { RbacService } from "../rbac/rbac.service.js";
import {
  AttendanceRecordEntity,
  type AttendanceStatus,
} from "./entities/attendance-record.entity.js";
import type { MarkAttendanceDto } from "./dto/mark-attendance.dto.js";

const LOCK_MS = 24 * 60 * 60 * 1000;

@Injectable()
export class AttendanceService {
  constructor(
    @Inject(TenantScopeService)
    private readonly tenantScopeService: TenantScopeService,
    @Inject(TenantConnectionService)
    private readonly tenantConnections: TenantConnectionService,
    @Inject(FeatureGatingService)
    private readonly featureGating: FeatureGatingService,
    @Inject(EVENTS_REPOSITORY)
    private readonly eventsRepository: EventsRepository,
    @Inject(MembersService) private readonly membersService: MembersService,
    @Inject(RbacService) private readonly rbacService: RbacService,
  ) {}

  isSessionLocked(eventEndAt: Date, now = new Date()): boolean {
    return now.getTime() > eventEndAt.getTime() + LOCK_MS;
  }

  async getAttendanceRoster(
    clubId: string,
    user: AuthUser,
    eventId: string,
  ) {
    await this.featureGating.assertFeatureEnabled(clubId, "attendance");
    const scope = await this.tenantScopeService.resolve(clubId);
    const event = await this.eventsRepository.findByIdAndClubId(
      scope.databaseName,
      eventId,
      scope.clubId,
    );

    if (!event) {
      throw new NotFoundException({
        code: "event_not_found",
        message: "Event not found",
      });
    }

    await this.rbacService.assertCoachCanAccessEvent(
      user,
      clubId,
      event.teamId,
    );

    const members = await this.membersService.listByClub(clubId, {
      teamId: event.teamId ?? undefined,
      status: "active",
    });

    const attendanceRepo = await this.tenantConnections.getRepository(
      scope.databaseName,
      AttendanceRecordEntity,
    );
    const records = await attendanceRepo.find({ where: { eventId } });
    const recordMap = new Map(records.map((row) => [row.memberId, row]));

    const roster = [];
    for (const member of members) {
      const rsvp = await this.eventsRepository.findRsvp(
        scope.databaseName,
        eventId,
        member.id,
      );
      const record = recordMap.get(member.id);
      const suggestedStatus: AttendanceStatus | null =
        rsvp?.status === "going" ? "present" : null;

      roster.push({
        memberId: member.id,
        memberName: member.name,
        rsvpStatus: rsvp?.status ?? "no_response",
        suggestedStatus,
        status: record?.status ?? null,
        clientTimestamp: record?.clientTimestamp?.toISOString() ?? null,
      });
    }

    return {
      eventId,
      locked: this.isSessionLocked(event.endAt),
      roster,
    };
  }

  async markAttendance(
    clubId: string,
    user: AuthUser,
    eventId: string,
    body: MarkAttendanceDto,
  ) {
    await this.featureGating.assertFeatureEnabled(clubId, "attendance");
    const scope = await this.tenantScopeService.resolve(clubId);
    const event = await this.eventsRepository.findByIdAndClubId(
      scope.databaseName,
      eventId,
      scope.clubId,
    );

    if (!event) {
      throw new NotFoundException({
        code: "event_not_found",
        message: "Event not found",
      });
    }

    await this.rbacService.assertCoachCanAccessEvent(
      user,
      clubId,
      event.teamId,
    );

    if (this.isSessionLocked(event.endAt)) {
      throw new ForbiddenException({
        code: "session_locked",
        message: "Attendance can no longer be changed for this session",
      });
    }

    await this.membersService.getById(clubId, body.memberId);

    const attendanceRepo = await this.tenantConnections.getRepository(
      scope.databaseName,
      AttendanceRecordEntity,
    );

    return attendanceRepo.save({
      eventId,
      memberId: body.memberId,
      status: body.status,
      markedByUserId: user.sub,
      clientTimestamp: new Date(body.clientTimestamp),
    });
  }

  async getMemberAttendanceHistory(clubId: string, memberId: string) {
    await this.featureGating.assertFeatureEnabled(clubId, "attendance");
    const scope = await this.tenantScopeService.resolve(clubId);
    await this.membersService.getById(clubId, memberId);

    const attendanceRepo = await this.tenantConnections.getRepository(
      scope.databaseName,
      AttendanceRecordEntity,
    );
    const records = await attendanceRepo.find({
      where: { memberId },
      order: { clientTimestamp: "DESC" },
    });

    const history = [];
    for (const record of records) {
      const event = await this.eventsRepository.findByIdAndClubId(
        scope.databaseName,
        record.eventId,
        scope.clubId,
      );
      if (!event) {
        continue;
      }

      history.push({
        eventId: event.id,
        eventTitle: event.title,
        startAt: event.startAt.toISOString(),
        status: record.status,
        clientTimestamp: record.clientTimestamp.toISOString(),
      });
    }

    return { memberId, history };
  }

  async syncOfflineBatch(
    clubId: string,
    user: AuthUser,
    marks: Array<MarkAttendanceDto & { eventId: string }>,
  ): Promise<{ synced: number; dropped: number; code?: string }> {
    let synced = 0;
    let dropped = 0;

    for (const mark of marks) {
      try {
        await this.markAttendance(clubId, user, mark.eventId, {
          memberId: mark.memberId,
          status: mark.status,
          clientTimestamp: mark.clientTimestamp,
        });
        synced += 1;
      } catch (error) {
        if (error instanceof ForbiddenException) {
          const body = error.getResponse();
          if (
            typeof body === "object" &&
            body !== null &&
            "code" in body &&
            (body as { code?: string }).code === "session_locked"
          ) {
            dropped += 1;
            continue;
          }
        }

        throw error;
      }
    }

    return {
      synced,
      dropped,
      ...(dropped > 0 ? { code: "session_locked" as const } : {}),
    };
  }
}
