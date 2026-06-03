import { describe, expect, it, vi } from "vitest";
import { Test } from "@nestjs/testing";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { FeeBillingService } from "../src/fee-billing/fee-billing.service.js";
import {
  FEE_BILLING_REPOSITORY,
  type FeeBillingRepository,
} from "../src/fee-billing/repositories/fee-billing.repository.interface.js";
import { TenantScopeService } from "../src/clubs/tenant-scope.service.js";
import { FeatureGatingService } from "../src/shared/services/feature-gating.service.js";
import { ClubsService } from "../src/clubs/clubs.service.js";
import { MembersService } from "../src/members/members.service.js";
import { MagicLinkService } from "../src/shared/services/magic-link.service.js";

describe("FeeBillingService", () => {
  it("lists fee types via repository token", async () => {
    const feeTypes = [
      {
        id: "ft-1",
        clubId: "club-1",
        name: "Monthly",
        defaultAmountJod: "10.00",
      },
    ];

    const repository: FeeBillingRepository = {
      listFeeTypes: vi.fn().mockResolvedValue(feeTypes),
      saveFeeType: vi.fn(),
      findFeeTypeById: vi.fn(),
      updateFeeType: vi.fn(),
      deleteFeeType: vi.fn(),
      listInvoices: vi.fn(),
      saveInvoice: vi.fn(),
      findInvoiceById: vi.fn(),
      updateInvoice: vi.fn(),
      listPendingInvoices: vi.fn(),
      listUnpaidPastDue: vi.fn(),
      getDashboardStats: vi.fn(),
    };

    const moduleRef = await Test.createTestingModule({
      providers: [
        FeeBillingService,
        { provide: FEE_BILLING_REPOSITORY, useValue: repository },
        {
          provide: TenantScopeService,
          useValue: {
            resolve: vi.fn().mockResolvedValue({
              clubId: "club-1",
              databaseName: "nasaq_club1",
            }),
          },
        },
        {
          provide: FeatureGatingService,
          useValue: { assertFeatureEnabled: vi.fn() },
        },
        { provide: ClubsService, useValue: { findById: vi.fn() } },
        { provide: MembersService, useValue: { getById: vi.fn() } },
        { provide: MagicLinkService, useValue: { sign: vi.fn(), verify: vi.fn() } },
        { provide: EventEmitter2, useValue: { emit: vi.fn() } },
      ],
    }).compile();

    const service = moduleRef.get(FeeBillingService);
    const result = await service.listFeeTypes("club-1");

    expect(result).toEqual(feeTypes);
    expect(repository.listFeeTypes).toHaveBeenCalledWith("nasaq_club1", "club-1");
  });
});
