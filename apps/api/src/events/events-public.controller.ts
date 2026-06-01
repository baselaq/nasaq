import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Patch,
} from "@nestjs/common";
import { Public } from "../shared/decorators/public.decorator.js";
import { EventResponseDto } from "./dto/event-response.dto.js";
import { PublicRsvpPatchDto } from "./dto/rsvp-link.dto.js";
import { EventsService } from "./events.service.js";

@Controller("public/rsvp")
@Public()
export class EventsPublicController {
  constructor(@Inject(EventsService) private readonly eventsService: EventsService) {}

  @Get(":token")
  async getRsvp(@Param("token") token: string) {
    const { event, member, rsvp } =
      await this.eventsService.getPublicRsvp(token);

    return {
      event: EventResponseDto.fromEntity(event),
      member: {
        id: member?.id,
        name: member?.name,
      },
      rsvp: rsvp
        ? { status: rsvp.status, updatedAt: rsvp.updatedAt.toISOString() }
        : null,
    };
  }

  @Patch(":token")
  async patchRsvp(
    @Param("token") token: string,
    @Body() body: PublicRsvpPatchDto,
  ) {
    const rsvp = await this.eventsService.setRsvpFromToken(token, body.status);
    return {
      status: rsvp.status,
      updatedAt: rsvp.updatedAt.toISOString(),
    };
  }
}
