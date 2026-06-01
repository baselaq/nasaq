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
  Query,
} from "@nestjs/common";
import { ActiveClubId } from "../shared/decorators/active-club-id.decorator.js";
import { CurrentUser } from "../shared/decorators/current-user.decorator.js";
import { Roles } from "../shared/decorators/roles.decorator.js";
import type { AuthUser } from "../shared/types/auth-user.types.js";
import { CreateEventSeriesDto } from "./dto/create-event-series.dto.js";
import { CreateEventDto } from "./dto/create-event.dto.js";
import { CreateRsvpLinkDto } from "./dto/rsvp-link.dto.js";
import { EventResponseDto } from "./dto/event-response.dto.js";
import { ListEventsQueryDto } from "./dto/list-events-query.dto.js";
import { EventsService } from "./events.service.js";

@Controller("events")
@Roles("admin", "coach")
export class EventsController {
  constructor(@Inject(EventsService) private readonly eventsService: EventsService) {}

  @Get()
  async list(
    @ActiveClubId() clubId: string,
    @CurrentUser() user: AuthUser,
    @Query() query: ListEventsQueryDto,
  ): Promise<EventResponseDto[]> {
    const events = await this.eventsService.list(clubId, user, query);
    return events.map((event) => EventResponseDto.fromEntity(event));
  }

  @Get(":id")
  async getOne(
    @ActiveClubId() clubId: string,
    @CurrentUser() user: AuthUser,
    @Param("id", ParseUUIDPipe) id: string,
  ): Promise<EventResponseDto> {
    const event = await this.eventsService.getById(clubId, user, id);
    return EventResponseDto.fromEntity(event);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @ActiveClubId() clubId: string,
    @CurrentUser() user: AuthUser,
    @Body() body: CreateEventDto,
  ): Promise<EventResponseDto> {
    const event = await this.eventsService.create(clubId, user, body);
    return EventResponseDto.fromEntity(event);
  }

  @Post("series")
  @HttpCode(HttpStatus.CREATED)
  async createSeries(
    @ActiveClubId() clubId: string,
    @CurrentUser() user: AuthUser,
    @Body() body: CreateEventSeriesDto,
  ): Promise<EventResponseDto[]> {
    const events = await this.eventsService.createSeries(clubId, user, body);
    return events.map((event) => EventResponseDto.fromEntity(event));
  }

  @Patch(":id")
  async update(
    @ActiveClubId() clubId: string,
    @CurrentUser() user: AuthUser,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() body: CreateEventDto,
  ): Promise<EventResponseDto> {
    const event = await this.eventsService.update(clubId, user, id, body);
    return EventResponseDto.fromEntity(event);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @ActiveClubId() clubId: string,
    @CurrentUser() user: AuthUser,
    @Param("id", ParseUUIDPipe) id: string,
  ): Promise<void> {
    await this.eventsService.remove(clubId, user, id);
  }

  @Post(":id/rsvp-links")
  @HttpCode(HttpStatus.CREATED)
  createRsvpLink(
    @ActiveClubId() clubId: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() body: CreateRsvpLinkDto,
  ) {
    return this.eventsService.createRsvpLink(clubId, id, body.memberId);
  }

  @Get(":id/rsvp-summary")
  getRsvpSummary(
    @ActiveClubId() clubId: string,
    @Param("id", ParseUUIDPipe) id: string,
  ) {
    return this.eventsService.getRsvpSummary(clubId, id);
  }
}
