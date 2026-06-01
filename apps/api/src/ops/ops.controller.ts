import {
  Body,
  Controller,
  Get,
  Inject,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { Public } from "../shared/decorators/public.decorator.js";
import { Roles } from "../shared/decorators/roles.decorator.js";
import { OpsRole } from "../shared/decorators/ops-role.decorator.js";
import { OpsRoleGuard } from "../shared/guards/ops-role.guard.js";
import { ClubsService } from "../clubs/clubs.service.js";
import { AssignSuperAdminDto } from "./dto/assign-super-admin.dto.js";
import { ClubPickerSearchQueryDto } from "./dto/club-picker-search-query.dto.js";
import { CreateClubDto } from "./dto/create-club.dto.js";
import { OpsListClubsQueryDto } from "./dto/ops-list-clubs-query.dto.js";
import { UpdateClubProfileDto } from "./dto/update-club-profile.dto.js";

@Controller("ops")
@UseGuards(OpsRoleGuard)
export class OpsController {
  constructor(@Inject(ClubsService) private readonly clubsService: ClubsService) {}

  @Get("clubs")
  @Roles("nasaq_admin")
  @OpsRole("ops_viewer")
  listClubs(@Query() query: OpsListClubsQueryDto) {
    return this.clubsService.listSummaries(query.search, query.status);
  }

  @Get("clubs/:clubId")
  @Roles("nasaq_admin")
  @OpsRole("ops_viewer")
  async getClub(@Param("clubId", ParseUUIDPipe) clubId: string) {
    const club = await this.clubsService.findById(clubId);
    if (!club) {
      throw new NotFoundException({
        code: "club_not_found",
        message: "Club not found",
      });
    }

    return club;
  }

  @Post("clubs")
  @Roles("nasaq_admin")
  @OpsRole("ops_provisioner")
  createClub(@Body() body: CreateClubDto) {
    return this.clubsService.createDraftClub(body);
  }

  @Post("clubs/:clubId/retry-provisioning")
  @Roles("nasaq_admin")
  @OpsRole("ops_provisioner")
  retryProvisioning(@Param("clubId", ParseUUIDPipe) clubId: string) {
    return this.clubsService.retryProvisioning(clubId);
  }

  @Post("clubs/:clubId/super-admin")
  @Roles("nasaq_admin")
  @OpsRole("ops_provisioner")
  assignSuperAdmin(
    @Param("clubId", ParseUUIDPipe) clubId: string,
    @Body() body: AssignSuperAdminDto,
  ) {
    return this.clubsService.assignSuperAdmin(clubId, body.phone);
  }

  @Patch("clubs/:clubId/profile")
  @Roles("nasaq_admin")
  @OpsRole("ops_provisioner")
  updateProfile(
    @Param("clubId", ParseUUIDPipe) clubId: string,
    @Body() body: UpdateClubProfileDto,
  ) {
    return this.clubsService.updateProfile(clubId, body);
  }

  @Post("clubs/:clubId/go-live")
  @Roles("nasaq_admin")
  @OpsRole("ops_provisioner")
  goLive(@Param("clubId", ParseUUIDPipe) clubId: string) {
    return this.clubsService.goLive(clubId);
  }
}

@Controller("platform")
export class PlatformController {
  constructor(@Inject(ClubsService) private readonly clubsService: ClubsService) {}

  @Get("club-picker/search")
  @Public()
  searchPicker(@Query() query: ClubPickerSearchQueryDto) {
    return this.clubsService.searchPicker(query.q ?? "");
  }
}
