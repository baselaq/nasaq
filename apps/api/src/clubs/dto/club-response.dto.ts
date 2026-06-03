import { Expose } from "class-transformer";
import type { ClubEntity } from "../entities/club.entity.js";

@Expose()
export class ClubResponseDto {
  @Expose()
  id!: string;

  @Expose()
  name!: string;

  @Expose()
  slug!: string;

  @Expose()
  status!: string;

  @Expose({ name: "databaseName" })
  databaseName!: string | null;

  @Expose()
  plan!: string;

  @Expose({ name: "primarySport" })
  primarySport!: string | null;

  @Expose()
  city!: string | null;

  @Expose({ name: "cliqAlias" })
  cliqAlias!: string | null;

  @Expose({ name: "logoUrl" })
  logoUrl!: string | null;

  @Expose({ name: "listedInPicker" })
  listedInPicker!: boolean;

  @Expose({ name: "inviteCode" })
  inviteCode!: string | null;

  @Expose({ name: "tenantSchemaVersion" })
  tenantSchemaVersion!: number;

  @Expose({ name: "provisioningError" })
  provisioningError!: string | null;

  @Expose()
  settings!: Record<string, unknown>;

  @Expose({ name: "createdAt" })
  createdAt!: string;

  @Expose({ name: "updatedAt" })
  updatedAt!: string;

  static fromEntity(club: ClubEntity): ClubResponseDto {
    const dto = new ClubResponseDto();
    dto.id = club.id;
    dto.name = club.name;
    dto.slug = club.slug;
    dto.status = club.status;
    dto.databaseName = club.databaseName ?? null;
    dto.plan = club.plan;
    dto.primarySport = club.primarySport ?? null;
    dto.city = club.city ?? null;
    dto.cliqAlias = club.cliqAlias ?? null;
    dto.logoUrl = club.logoUrl ?? null;
    dto.listedInPicker = club.listedInPicker;
    dto.inviteCode = club.inviteCode ?? null;
    dto.tenantSchemaVersion = club.tenantSchemaVersion;
    dto.provisioningError = club.provisioningError ?? null;
    dto.settings = club.settings;
    dto.createdAt = club.createdAt.toISOString();
    dto.updatedAt = club.updatedAt.toISOString();
    return dto;
  }
}
