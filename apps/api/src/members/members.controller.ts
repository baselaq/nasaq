import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import {
  Body,
  Controller,
  Get,
  Header,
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
import { Roles } from "../shared/decorators/roles.decorator.js";
import { CreateMemberDto } from "./dto/create-member.dto.js";
import { ListMembersQueryDto } from "./dto/list-members-query.dto.js";
import { MemberResponseDto } from "./dto/member-response.dto.js";
import { ImportMembersDto } from "./dto/import-members.dto.js";
import { UpdateMemberDto } from "./dto/update-member.dto.js";
import { MembersService } from "./members.service.js";

@ApiTags("members")
@ApiBearerAuth()
@Controller("members")
@Roles("admin")
export class MembersController {
  constructor(
    @Inject(MembersService) private readonly membersService: MembersService,
  ) {}

  @Get("export.csv")
  @Header("Content-Type", "text/csv; charset=utf-8")
  async exportCsv(@ActiveClubId() clubId: string): Promise<string> {
    return this.membersService.exportCsv(clubId);
  }

  @Post("import")
  @HttpCode(HttpStatus.OK)
  importMembers(
    @ActiveClubId() clubId: string,
    @Body() body: ImportMembersDto,
  ) {
    return this.membersService.importRows(clubId, body.rows);
  }

  @Post("registration-links")
  @HttpCode(HttpStatus.CREATED)
  createRegistrationLink(@ActiveClubId() clubId: string) {
    return this.membersService.createRegistrationLink(clubId);
  }

  @Get()
  async list(
    @ActiveClubId() clubId: string,
    @Query() query: ListMembersQueryDto,
  ): Promise<MemberResponseDto[]> {
    const members = await this.membersService.listByClub(clubId, query);
    return members.map((member) => MemberResponseDto.fromEntity(member));
  }

  @Get(":id")
  async getOne(
    @ActiveClubId() clubId: string,
    @Param("id", ParseUUIDPipe) id: string,
  ): Promise<MemberResponseDto> {
    const member = await this.membersService.getById(clubId, id);
    return MemberResponseDto.fromEntity(member);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @ActiveClubId() clubId: string,
    @Body() body: CreateMemberDto,
  ): Promise<MemberResponseDto> {
    const member = await this.membersService.create(clubId, body);
    return MemberResponseDto.fromEntity(member);
  }

  @Patch(":id")
  async update(
    @ActiveClubId() clubId: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() body: UpdateMemberDto,
  ): Promise<MemberResponseDto> {
    const member = await this.membersService.update(clubId, id, body);
    return MemberResponseDto.fromEntity(member);
  }
}
