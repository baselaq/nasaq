import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ClubsService } from "../clubs/clubs.service.js";
import type { RejectUpgradeRequestDto } from "./dto/reject-upgrade-request.dto.js";
import { UpgradeRequestEntity } from "./entities/upgrade-request.entity.js";

@Injectable()
export class UpgradeRequestsService {
  constructor(
    @InjectRepository(UpgradeRequestEntity)
    private readonly repository: Repository<UpgradeRequestEntity>,
    @Inject(ClubsService) private readonly clubsService: ClubsService,
  ) {}

  async createRequest(clubId: string): Promise<UpgradeRequestEntity> {
    const club = await this.clubsService.findById(clubId);
    if (!club) {
      throw new NotFoundException({
        code: "club_not_found",
        message: "Club not found",
      });
    }

    if (club.plan === "standard") {
      throw new ConflictException({
        code: "already_standard",
        message: "Club is already on the Standard plan",
      });
    }

    const existingPending = await this.repository.findOne({
      where: { clubId, status: "pending" },
    });

    if (existingPending) {
      throw new ConflictException({
        code: "pending_request_exists",
        message: "A pending upgrade request already exists for this club",
      });
    }

    return this.repository.save({ clubId, status: "pending" });
  }

  listRequests(status?: "pending" | "approved" | "rejected") {
    const qb = this.repository
      .createQueryBuilder("request")
      .leftJoinAndSelect("request.club", "club")
      .orderBy("request.requestedAt", "DESC");

    if (status) {
      qb.andWhere("request.status = :status", { status });
    }

    return qb.getMany();
  }

  async approveRequest(id: string): Promise<UpgradeRequestEntity> {
    const request = await this.requireRequest(id);

    if (request.status !== "pending") {
      throw new ConflictException({
        code: "upgrade_not_pending",
        message: "Upgrade request is not pending",
      });
    }

    await this.clubsService.setClubPlan(request.clubId, "standard");

    request.status = "approved";
    request.resolvedAt = new Date();
    request.rejectReason = null;
    return this.repository.save(request);
  }

  async rejectRequest(
    id: string,
    input: RejectUpgradeRequestDto = {},
  ): Promise<UpgradeRequestEntity> {
    const request = await this.requireRequest(id);

    if (request.status !== "pending") {
      throw new ConflictException({
        code: "upgrade_not_pending",
        message: "Upgrade request is not pending",
      });
    }

    request.status = "rejected";
    request.resolvedAt = new Date();
    request.rejectReason = input.reason?.trim() || null;
    return this.repository.save(request);
  }

  private async requireRequest(id: string): Promise<UpgradeRequestEntity> {
    const request = await this.repository.findOne({
      where: { id },
      relations: ["club"],
    });

    if (!request) {
      throw new NotFoundException({
        code: "upgrade_not_found",
        message: "Upgrade request not found",
      });
    }

    return request;
  }
}
