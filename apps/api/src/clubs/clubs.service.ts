import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ProvisioningService } from "../provisioning/provisioning.service.js";
import { generateInviteCode } from "./utils/invite-code.util.js";
import {
  appendSlugSuffix,
  isValidSlug,
  slugFromClubName,
} from "./utils/slug.util.js";
import {
  ClubEntity,
  tenantDatabaseName,
} from "./entities/club.entity.js";
import { ClubMembershipEntity } from "./entities/club-membership.entity.js";
import type { ClubPlan } from "./entities/club.entity.js";
import {
  CLUBS_REPOSITORY,
  type ClubsRepository,
} from "./repositories/clubs.repository.interface.js";
import type { ClubStatus } from "./types/club-status.js";
import { UsersService } from "../users/users.service.js";

@Injectable()
export class ClubsService {
  constructor(
    @Inject(CLUBS_REPOSITORY)
    private readonly clubsRepository: ClubsRepository,
    @Inject(ProvisioningService)
    private readonly provisioningService: ProvisioningService,
    @InjectRepository(ClubMembershipEntity)
    private readonly membershipRepository: Repository<ClubMembershipEntity>,
    @Inject(UsersService)
    private readonly usersService: UsersService,
  ) {}

  findById(id: string): Promise<ClubEntity | null> {
    return this.clubsRepository.findById(id);
  }

  findBySlug(slug: string): Promise<ClubEntity | null> {
    return this.clubsRepository.findBySlug(slug);
  }

  listSummaries(search?: string, statuses?: ClubStatus[]) {
    return this.clubsRepository.findAllSummaries(search, statuses);
  }

  searchPicker(query: string) {
    return this.clubsRepository.searchPicker(query);
  }

  resolveInviteCode(code: string) {
    return this.clubsRepository.findByInviteCode(code);
  }

  findBySlugLikeName(name: string) {
    return this.clubsRepository.findByNameInsensitive(name.trim());
  }

  async redeemInviteCode(code: string) {
    const normalized = code.trim();
    let club = await this.clubsRepository.findByInviteCode(normalized);

    if (!club) {
      throw new NotFoundException({
        code: "invite_not_found",
        message: "Invite code not found",
      });
    }

    if (!club.inviteCode) {
      const inviteCode = generateInviteCode();
      club = (await this.clubsRepository.updateClub(club.id, { inviteCode }))!;
    }

    if (club.status !== "active") {
      throw new BadRequestException({
        code: "club_not_active",
        message: "Club is not active yet",
      });
    }

    return {
      slug: club.slug,
      name: club.name,
      city: club.city ?? null,
      logoUrl: club.logoUrl ?? null,
    };
  }

  setClubPlan(clubId: string, plan: ClubPlan) {
    return this.requireClub(clubId).then((club) =>
      this.clubsRepository.updateClub(club.id, { plan }),
    );
  }

  async createDraftClub(input: {
    name: string;
    slug?: string;
  }): Promise<ClubEntity> {
    const slug = await this.resolveUniqueSlug(input.slug ?? slugFromClubName(input.name));

    const club = await this.clubsRepository.save({
      name: input.name.trim(),
      slug,
      status: "provisioning",
      plan: "free",
      settings: {},
      listedInPicker: true,
    });

    const databaseName = tenantDatabaseName(club.id);
    await this.clubsRepository.updateClub(club.id, { databaseName });

    await this.provisioningService.enqueueProvisionDatabase(club.id);

    return (await this.clubsRepository.findById(club.id))!;
  }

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

  async updateProfile(
    clubId: string,
    input: {
      name?: string;
      slug?: string;
      plan?: ClubPlan;
      primarySport?: string;
      city?: string;
      cliqAlias?: string;
      listedInPicker?: boolean;
      logoUrl?: string | null;
    },
  ): Promise<ClubEntity> {
    const club = await this.requireClub(clubId);

    if (
      club.status !== "pending_go_live" &&
      club.status !== "pending_super_admin" &&
      club.status !== "provisioning_failed" &&
      club.status !== "draft"
    ) {
      throw new BadRequestException({
        code: "invalid_club_status",
        message: "Profile can only be edited before go-live",
      });
    }

    const patch: Partial<ClubEntity> = {};

    if (input.name !== undefined) {
      patch.name = input.name.trim();
    }

    if (input.slug !== undefined) {
      if (club.status === "active") {
        throw new BadRequestException({
          code: "slug_immutable",
          message: "Slug cannot be changed after go-live",
        });
      }

      const slug = input.slug.trim().toLowerCase();
      if (!isValidSlug(slug)) {
        throw new BadRequestException({
          code: "invalid_slug",
          message: "Slug format is invalid",
        });
      }

      if (slug !== club.slug && (await this.clubsRepository.slugExists(slug))) {
        throw new BadRequestException({
          code: "slug_taken",
          message: "Slug is already taken",
        });
      }

      patch.slug = slug;
    }

    if (input.plan !== undefined) patch.plan = input.plan;
    if (input.primarySport !== undefined) patch.primarySport = input.primarySport;
    if (input.city !== undefined) patch.city = input.city;
    if (input.cliqAlias !== undefined) patch.cliqAlias = input.cliqAlias;
    if (input.listedInPicker !== undefined) {
      patch.listedInPicker = input.listedInPicker;
    }
    if (input.logoUrl !== undefined) patch.logoUrl = input.logoUrl;

    return (await this.clubsRepository.updateClub(clubId, patch))!;
  }

  async goLive(clubId: string): Promise<ClubEntity> {
    const club = await this.requireClub(clubId);

    if (club.status !== "pending_go_live") {
      throw new BadRequestException({
        code: "invalid_club_status",
        message: "Club must be pending go-live",
      });
    }

    this.assertGoLiveProfileComplete(club);

    const inviteCode = club.inviteCode ?? generateInviteCode();

    return (await this.clubsRepository.updateClub(clubId, {
      status: "active",
      inviteCode,
    }))!;
  }

  retryProvisioning(clubId: string) {
    return this.provisioningService.retryProvisioning(clubId);
  }

  updateSettings(
    id: string,
    settings: Record<string, unknown>,
  ): Promise<ClubEntity | null> {
    return this.clubsRepository.updateSettings(id, settings);
  }

  private assertGoLiveProfileComplete(club: ClubEntity): void {
    const missing: string[] = [];

    if (!club.name?.trim()) missing.push("name");
    if (!club.slug?.trim()) missing.push("slug");
    if (!club.plan) missing.push("plan");
    if (!club.primarySport?.trim()) missing.push("primarySport");
    if (!club.city?.trim()) missing.push("city");
    if (!club.cliqAlias?.trim()) missing.push("cliqAlias");

    if (missing.length > 0) {
      throw new BadRequestException({
        code: "profile_incomplete",
        message: `Missing required profile fields: ${missing.join(", ")}`,
      });
    }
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

  private async resolveUniqueSlug(preferred: string): Promise<string> {
    let candidate = preferred;
    if (!isValidSlug(candidate)) {
      candidate = slugFromClubName(preferred);
    }

    if (!(await this.clubsRepository.slugExists(candidate))) {
      return candidate;
    }

    for (let suffix = 2; suffix <= 99; suffix += 1) {
      const next = appendSlugSuffix(candidate, suffix);
      if (!(await this.clubsRepository.slugExists(next))) {
        return next;
      }
    }

    throw new BadRequestException({
      code: "slug_unavailable",
      message: "Could not allocate a unique slug",
    });
  }
}
