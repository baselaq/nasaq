import {
  Body,
  Controller,
  ForbiddenException,
  Inject,
  Post,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { AuthService } from "../auth/auth.service.js";
import { CurrentUser } from "../shared/decorators/current-user.decorator.js";
import { Roles } from "../shared/decorators/roles.decorator.js";
import type { AuthUser } from "../shared/types/auth-user.types.js";
import { UsersService } from "../users/users.service.js";
import { BootstrapClubDto } from "./dto/bootstrap-club.dto.js";
import { ClubMembershipEntity } from "./entities/club-membership.entity.js";
import { ClubsService } from "./clubs.service.js";

@Controller("clubs")
export class ClubsController {
  constructor(
    @Inject(ClubsService) private readonly clubsService: ClubsService,
    @Inject(AuthService) private readonly authService: AuthService,
    @Inject(UsersService) private readonly usersService: UsersService,
    @InjectRepository(ClubMembershipEntity)
    private readonly membershipRepository: Repository<ClubMembershipEntity>,
  ) {}

  @Post("bootstrap")
  @Roles("admin")
  async bootstrap(
    @CurrentUser() user: AuthUser,
    @Body() body: BootstrapClubDto,
  ) {
    if (user.club_id) {
      throw new ForbiddenException({
        code: "club_already_exists",
        message: "User already belongs to a club",
      });
    }

    const owner = await this.usersService.findById(user.sub);
    if (owner?.isSystem) {
      throw new ForbiddenException({
        code: "owner_cannot_bootstrap_club",
        message: "Owner accounts cannot create clubs",
      });
    }

    const existingMembership = await this.membershipRepository.findOne({
      where: { userId: user.sub },
    });

    if (existingMembership) {
      throw new ForbiddenException({
        code: "club_already_exists",
        message: "User already belongs to a club",
      });
    }

    const club = await this.clubsService.create(body.name, "free");

    await this.membershipRepository.save({
      userId: user.sub,
      clubId: club.id,
      role: "admin",
    });

    const accessToken = this.authService.signAccessToken({
      sub: user.sub,
      club_id: club.id,
      role: "admin",
    });

    return {
      accessToken,
      club: {
        id: club.id,
        name: club.name,
        plan: club.plan,
      },
    };
  }
}
