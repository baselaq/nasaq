import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import {
  Body,
  Controller,
  Get,
  HttpCode,
  Inject,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { Public } from "../shared/decorators/public.decorator.js";
import { Roles } from "../shared/decorators/roles.decorator.js";
import { OpsRole } from "../shared/decorators/ops-role.decorator.js";
import { OpsRoleGuard } from "../shared/guards/ops-role.guard.js";
import { ClubsService } from "../clubs/clubs.service.js";
import { UpgradeRequestsService } from "../upgrade-requests/upgrade-requests.service.js";
import { WaitlistService } from "../waitlist/waitlist.service.js";
import { AssignSuperAdminDto } from "./dto/assign-super-admin.dto.js";
import { ClubPickerSearchQueryDto } from "./dto/club-picker-search-query.dto.js";
import { CreateClubDto } from "./dto/create-club.dto.js";
import { OpsListClubsQueryDto } from "./dto/ops-list-clubs-query.dto.js";
import { UpdateClubProfileDto } from "./dto/update-club-profile.dto.js";
import { CreateWaitlistEntryDto } from "../waitlist/dto/create-waitlist-entry.dto.js";
import { ListWaitlistQueryDto } from "../waitlist/dto/list-waitlist-query.dto.js";
import { ListUpgradeRequestsQueryDto } from "./dto/list-upgrade-requests-query.dto.js";
import { RejectUpgradeRequestDto } from "../upgrade-requests/dto/reject-upgrade-request.dto.js";
import { RegisterMemberDto } from "../members/dto/register-member.dto.js";
import { MemberResponseDto } from "../members/dto/member-response.dto.js";
import { MembersService } from "../members/members.service.js";
import { PaymentReminderService } from "../fee-billing/payment-reminder.service.js";
import { ClubResponseDto } from "../clubs/dto/club-response.dto.js";

@ApiTags("ops")
@ApiBearerAuth()
@Controller("ops")
@UseGuards(OpsRoleGuard)
export class OpsController {
  constructor(
    @Inject(ClubsService) private readonly clubsService: ClubsService,
    @Inject(WaitlistService) private readonly waitlistService: WaitlistService,
    @Inject(UpgradeRequestsService)
    private readonly upgradeRequestsService: UpgradeRequestsService,
    @Inject(PaymentReminderService)
    private readonly paymentReminderService: PaymentReminderService,
  ) {}

  @Get("clubs")
  @Roles("nasaq_admin")
  @OpsRole("ops_viewer")
  listClubs(@Query() query: OpsListClubsQueryDto) {
    return this.clubsService.listSummaries(query.search, query.status);
  }

  @Get("clubs/:clubId")
  @Roles("nasaq_admin")
  @OpsRole("ops_viewer")
  async getClub(
    @Param("clubId", ParseUUIDPipe) clubId: string,
  ): Promise<ClubResponseDto> {
    const club = await this.clubsService.findById(clubId);
    if (!club) {
      throw new NotFoundException({
        code: "club_not_found",
        message: "Club not found",
      });
    }

    return ClubResponseDto.fromEntity(club);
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

  @Get("waitlist")
  @Roles("nasaq_admin")
  @OpsRole("ops_viewer")
  listWaitlist(@Query() query: ListWaitlistQueryDto) {
    return this.waitlistService.listEntries(query.status);
  }

  @Post("waitlist/:id/approve")
  @Roles("nasaq_admin")
  @OpsRole("ops_provisioner")
  approveWaitlist(@Param("id", ParseUUIDPipe) id: string) {
    return this.waitlistService.approveEntry(id);
  }

  @Post("waitlist/:id/reject")
  @Roles("nasaq_admin")
  @OpsRole("ops_provisioner")
  rejectWaitlist(@Param("id", ParseUUIDPipe) id: string) {
    return this.waitlistService.rejectEntry(id);
  }

  @Get("upgrade-requests")
  @Roles("nasaq_admin")
  @OpsRole("ops_viewer")
  listUpgradeRequests(@Query() query: ListUpgradeRequestsQueryDto) {
    return this.upgradeRequestsService.listRequests(query.status);
  }

  @Post("upgrade-requests/:id/approve")
  @Roles("nasaq_admin")
  @OpsRole("ops_provisioner")
  approveUpgradeRequest(@Param("id", ParseUUIDPipe) id: string) {
    return this.upgradeRequestsService.approveRequest(id);
  }

  @Post("upgrade-requests/:id/reject")
  @Roles("nasaq_admin")
  @OpsRole("ops_provisioner")
  rejectUpgradeRequest(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() body: RejectUpgradeRequestDto,
  ) {
    return this.upgradeRequestsService.rejectRequest(id, body);
  }

  @Post("reminders/run")
  @Roles("nasaq_admin")
  @OpsRole("ops_provisioner")
  runPaymentReminders() {
    return this.paymentReminderService.processDueReminders();
  }
}

@Controller("platform")
export class PlatformController {
  constructor(
    @Inject(ClubsService) private readonly clubsService: ClubsService,
    @Inject(WaitlistService) private readonly waitlistService: WaitlistService,
    @Inject(MembersService) private readonly membersService: MembersService,
  ) {}

  @Get("club-picker/search")
  @Public()
  searchPicker(@Query() query: ClubPickerSearchQueryDto) {
    return this.clubsService.searchPicker(query.q ?? "");
  }

  @Get("club-picker/invite/:code")
  @Public()
  redeemInvite(@Param("code") code: string) {
    return this.clubsService.redeemInviteCode(code);
  }

  @Post("waitlist")
  @Public()
  @HttpCode(201)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  createWaitlistEntry(@Body() body: CreateWaitlistEntryDto) {
    return this.waitlistService.createEntry(body);
  }

  @Post("register/:token")
  @Public()
  @HttpCode(201)
  async registerMember(
    @Param("token") token: string,
    @Body() body: RegisterMemberDto,
  ) {
    const member = await this.membersService.registerWithToken(token, body);
    return MemberResponseDto.fromEntity(member);
  }
}
