import { describe, expect, it, vi } from "vitest";
import { getRepositoryToken } from "@nestjs/typeorm";
import { Test } from "@nestjs/testing";
import { ClubsService } from "../src/clubs/clubs.service.js";
import type { ClubEntity } from "../src/clubs/entities/club.entity.js";
import { ClubMembershipEntity } from "../src/clubs/entities/club-membership.entity.js";
import {
  CLUBS_REPOSITORY,
  type ClubsRepository,
} from "../src/clubs/repositories/clubs.repository.interface.js";
import { ProvisioningService } from "../src/provisioning/provisioning.service.js";
import { UsersService } from "../src/users/users.service.js";

describe("ClubsService", () => {
  it("uses repository token without database", async () => {
    const club: ClubEntity = {
      id: "club-1",
      name: "Amman FC",
      slug: "amman-fc",
      status: "active",
      plan: "free",
      settings: {},
      listedInPicker: true,
      tenantSchemaVersion: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const repository: ClubsRepository = {
      findById: vi.fn().mockResolvedValue(club),
      findBySlug: vi.fn(),
      findByInviteCode: vi.fn(),
      slugExists: vi.fn(),
      findAllSummaries: vi.fn(),
      searchPicker: vi.fn(),
      save: vi.fn().mockResolvedValue(club),
      updateClub: vi.fn(),
      updateSettings: vi.fn().mockResolvedValue(club),
    };

    const moduleRef = await Test.createTestingModule({
      providers: [
        ClubsService,
        { provide: CLUBS_REPOSITORY, useValue: repository },
        {
          provide: ProvisioningService,
          useValue: { enqueueProvisionDatabase: vi.fn() },
        },
        {
          provide: getRepositoryToken(ClubMembershipEntity),
          useValue: { findOne: vi.fn(), save: vi.fn() },
        },
        {
          provide: UsersService,
          useValue: { findOrCreateByPhone: vi.fn() },
        },
      ],
    }).compile();

    const service = moduleRef.get(ClubsService);
    const result = await service.findById("club-1");

    expect(result).toEqual(club);
    expect(repository.findById).toHaveBeenCalledWith("club-1");
  });
});
