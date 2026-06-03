import { Inject, Injectable } from "@nestjs/common";
import { ClubsService } from "../clubs/clubs.service.js";
import { TenantConnectionService } from "../database/tenant-connection.service.js";

@Injectable()
export class DashboardStatsService {
  constructor(
    @Inject(ClubsService) private readonly clubsService: ClubsService,
    @Inject(TenantConnectionService)
    private readonly tenantConnections: TenantConnectionService,
  ) {}

  async countUpcomingEvents(
    clubId: string,
    teamId?: string | null,
  ): Promise<number> {
    const club = await this.clubsService.findById(clubId);
    if (!club?.databaseName) {
      return 0;
    }

    try {
      const dataSource = await this.tenantConnections.getDataSource(
        club.databaseName,
      );
      const params: string[] = [clubId];
      let teamFilter = "";
      if (teamId) {
        params.push(teamId);
        teamFilter = ` AND (team_id = $2 OR team_id IS NULL)`;
      }

      const result = await dataSource.query<{ count: string }[]>(
        `
          SELECT COUNT(*)::text AS count
          FROM events
          WHERE club_id = $1
            AND start_at > NOW()
            AND start_at <= NOW() + INTERVAL '7 days'
            ${teamFilter}
        `,
        params,
      );

      return parseInt(result[0]?.count ?? "0", 10);
    } catch {
      return 0;
    }
  }

  async countOutstandingFees(clubId: string): Promise<number> {
    const club = await this.clubsService.findById(clubId);
    if (!club?.databaseName) {
      return 0;
    }

    try {
      const dataSource = await this.tenantConnections.getDataSource(
        club.databaseName,
      );
      const result = await dataSource.query<{ count: string }[]>(
        `
          SELECT COUNT(*)::text AS count
          FROM invoices
          WHERE club_id = $1
            AND status IN ('unpaid', 'overdue')
        `,
        [clubId],
      );

      return parseInt(result[0]?.count ?? "0", 10);
    } catch {
      return 0;
    }
  }
}
