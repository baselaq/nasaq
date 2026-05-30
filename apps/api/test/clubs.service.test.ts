import { describe, expect, it, vi } from "vitest";
import { Test } from "@nestjs/testing";
import { ClubsService } from "../src/clubs/clubs.service.js";
import type { ClubEntity } from "../src/clubs/entities/club.entity.js";
import {
  CLUBS_REPOSITORY,
  type ClubsRepository,
} from "../src/clubs/repositories/clubs.repository.interface.js";

describe("ClubsService", () => {
  it("uses repository token without database", async () => {
    const club: ClubEntity = {
      id: "club-1",
      name: "Amman FC",
      plan: "free",
      settings: {},
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const repository: ClubsRepository = {
      findById: vi.fn().mockResolvedValue(club),
      save: vi.fn().mockResolvedValue(club),
      updateSettings: vi.fn().mockResolvedValue(club),
    };

    const moduleRef = await Test.createTestingModule({
      providers: [
        ClubsService,
        { provide: CLUBS_REPOSITORY, useValue: repository },
      ],
    }).compile();

    const service = moduleRef.get(ClubsService);
    const result = await service.findById("club-1");

    expect(result).toEqual(club);
    expect(repository.findById).toHaveBeenCalledWith("club-1");
  });
});
