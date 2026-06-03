import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from "@nestjs/common";
import { ActiveClubId } from "../shared/decorators/active-club-id.decorator.js";
import { Roles } from "../shared/decorators/roles.decorator.js";
import { CreateTeamDto } from "./dto/create-team.dto.js";
import { TeamResponseDto } from "./dto/team-response.dto.js";
import { UpdateTeamDto } from "./dto/update-team.dto.js";
import { TeamsService } from "./teams.service.js";

@ApiTags("teams")
@ApiBearerAuth()
@Controller("teams")
@Roles("admin")
export class TeamsController {
  constructor(@Inject(TeamsService) private readonly teamsService: TeamsService) {}

  @Get()
  async list(@ActiveClubId() clubId: string): Promise<TeamResponseDto[]> {
    const teams = await this.teamsService.listByClub(clubId);
    return teams.map((team) => TeamResponseDto.fromEntity(team));
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @ActiveClubId() clubId: string,
    @Body() body: CreateTeamDto,
  ): Promise<TeamResponseDto> {
    const team = await this.teamsService.create(clubId, body.name);
    return TeamResponseDto.fromEntity(team);
  }

  @Patch(":id")
  async update(
    @ActiveClubId() clubId: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() body: UpdateTeamDto,
  ): Promise<TeamResponseDto> {
    const team = await this.teamsService.update(
      clubId,
      id,
      body.name,
    );
    return TeamResponseDto.fromEntity(team);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @ActiveClubId() clubId: string,
    @Param("id", ParseUUIDPipe) id: string,
  ): Promise<void> {
    await this.teamsService.remove(clubId, id);
  }
}
