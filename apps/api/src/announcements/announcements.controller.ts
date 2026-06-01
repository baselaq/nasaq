import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  ParseUUIDPipe,
  Post,
} from "@nestjs/common";
import { ActiveClubId } from "../shared/decorators/active-club-id.decorator.js";
import { CurrentUser } from "../shared/decorators/current-user.decorator.js";
import { Roles } from "../shared/decorators/roles.decorator.js";
import type { AuthUser } from "../shared/types/auth-user.types.js";
import { CreateAnnouncementDto } from "./dto/create-announcement.dto.js";
import { AnnouncementsService } from "./announcements.service.js";

@Controller("announcements")
@Roles("admin", "coach")
export class AnnouncementsController {
  constructor(
    @Inject(AnnouncementsService)
    private readonly announcementsService: AnnouncementsService,
  ) {}

  @Get()
  async list(@ActiveClubId() clubId: string, @CurrentUser() user: AuthUser) {
    const rows = await this.announcementsService.list(clubId, user);
    return rows.map((row) => ({
      id: row.id,
      audienceType: row.audienceType,
      audienceRef: row.audienceRef,
      body: row.body,
      authorUserId: row.authorUserId,
      createdAt: row.createdAt.toISOString(),
    }));
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @ActiveClubId() clubId: string,
    @CurrentUser() user: AuthUser,
    @Body() body: CreateAnnouncementDto,
  ) {
    const row = await this.announcementsService.create(clubId, user, body);
    return {
      id: row.id,
      audienceType: row.audienceType,
      audienceRef: row.audienceRef,
      body: row.body,
      createdAt: row.createdAt.toISOString(),
    };
  }

  @Get(":id/share-text")
  getShareText(
    @ActiveClubId() clubId: string,
    @CurrentUser() user: AuthUser,
    @Param("id", ParseUUIDPipe) id: string,
  ) {
    return this.announcementsService.getShareText(clubId, user, id);
  }
}
