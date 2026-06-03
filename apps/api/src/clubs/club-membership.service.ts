import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { UsersService } from "../users/users.service.js";
import { ClubEntity } from "./entities/club.entity.js";
import { ClubMembershipEntity } from "./entities/club-membership.entity.js";
import {
  CLUBS_REPOSITORY,
  type ClubsRepository,
} from "./repositories/clubs.repository.interface.js";

@Injectable()
export class ClubMembershipService {
  constructor(
    @Inject(CLUBS_REPOSITORY)
    private readonly clubsRepository: ClubsRepository,
    @InjectRepository(ClubMembershipEntity)
    private readonly membershipRepository: Repository<ClubMembershipEntity>,
    @Inject(UsersService)
    private readonly usersService: UsersService,
  ) {}

  async assignSuperAdmin(clubId: string, phone: string): Promise<ClubEntity> {
    const club = await this.requireClub(clubId);

    if (club.status !== "pending_super_admin") {
      throw new BadRequestException({
        code: "invalid_club_status",
        message: "Super admin can only be assigned after provisioning succeeds",
      });
    }

    const user = await this.usersService.findOrCreateByPhone(phone);

    const existingSuperAdmin = await this.membershipRepository.findOne({
      where: { clubId, isSuperAdmin: true },
    });

    if (existingSuperAdmin) {
      throw new BadRequestException({
        code: "super_admin_exists",
        message: "Club already has a super admin",
      });
    }

    await this.membershipRepository.save({
      userId: user.id,
      clubId,
      role: "admin",
      isSuperAdmin: true,
      status: "active",
    });

    return (await this.clubsRepository.updateClub(clubId, {
      status: "pending_go_live",
    }))!;
  }

  private async requireClub(clubId: string): Promise<ClubEntity> {
    const club = await this.clubsRepository.findById(clubId);
    if (!club) {
      throw new NotFoundException({
        code: "club_not_found",
        message: "Club not found",
      });
    }

    return club;
  }
}
