import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
} from "@nestjs/common";
import { ActiveClubId } from "../shared/decorators/active-club-id.decorator.js";
import { Roles } from "../shared/decorators/roles.decorator.js";
import { CoachResponseDto } from "./dto/coach-response.dto.js";
import { InviteCoachDto } from "./dto/invite-coach.dto.js";
import { CoachesService } from "./coaches.service.js";

@Controller("coaches")
@Roles("admin")
export class CoachesController {
  constructor(@Inject(CoachesService) private readonly coachesService: CoachesService) {}

  @Post("invite")
  @HttpCode(HttpStatus.CREATED)
  async invite(
    @ActiveClubId() clubId: string,
    @Body() body: InviteCoachDto,
  ): Promise<CoachResponseDto> {
    await this.coachesService.invite(clubId, body);
    const coaches = await this.coachesService.list(clubId);
    const coach = coaches.find(
      (entry) => entry.phone === body.phone.trim(),
    );
    return CoachResponseDto.fromRecord(
      coach ?? { userId: "", phone: body.phone, teamIds: body.teamIds },
    );
  }

  @Get()
  async list(@ActiveClubId() clubId: string): Promise<CoachResponseDto[]> {
    const coaches = await this.coachesService.list(clubId);
    return coaches.map((coach) => CoachResponseDto.fromRecord(coach));
  }
}
