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
import { CreateFeeTypeDto } from "./dto/create-fee-type.dto.js";
import { FeeTypeResponseDto } from "./dto/fee-type-response.dto.js";
import { UpdateFeeTypeDto } from "./dto/update-fee-type.dto.js";
import { FeeBillingService } from "./fee-billing.service.js";

@Controller("fee-types")
@Roles("admin")
export class FeeTypesController {
  constructor(
    @Inject(FeeBillingService) private readonly feeBillingService: FeeBillingService,
  ) {}

  @Get()
  async list(@ActiveClubId() clubId: string) {
    const rows = await this.feeBillingService.listFeeTypes(clubId);
    return rows.map((row) => FeeTypeResponseDto.fromEntity(row));
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@ActiveClubId() clubId: string, @Body() body: CreateFeeTypeDto) {
    const row = await this.feeBillingService.createFeeType(clubId, body);
    return FeeTypeResponseDto.fromEntity(row);
  }

  @Patch(":id")
  async update(
    @ActiveClubId() clubId: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() body: UpdateFeeTypeDto,
  ) {
    const row = await this.feeBillingService.updateFeeType(clubId, id, body);
    return FeeTypeResponseDto.fromEntity(row);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @ActiveClubId() clubId: string,
    @Param("id", ParseUUIDPipe) id: string,
  ): Promise<void> {
    await this.feeBillingService.deleteFeeType(clubId, id);
  }
}
