import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { randomUUID } from "node:crypto";
import { Repository } from "typeorm";
import { SMS_PROVIDER, type SmsProvider } from "../auth/providers/sms-provider.interface.js";
import { ClubsService } from "../clubs/clubs.service.js";
import type { CreateWaitlistEntryDto } from "./dto/create-waitlist-entry.dto.js";
import { WaitlistEntryEntity } from "./entities/waitlist-entry.entity.js";

@Injectable()
export class WaitlistService {
  constructor(
    @InjectRepository(WaitlistEntryEntity)
    private readonly repository: Repository<WaitlistEntryEntity>,
    @Inject(ClubsService) private readonly clubsService: ClubsService,
    @Inject(SMS_PROVIDER) private readonly smsProvider: SmsProvider,
  ) {}

  async createEntry(input: CreateWaitlistEntryDto): Promise<WaitlistEntryEntity> {
    return this.repository.save({
      name: input.name.trim(),
      phone: input.phone.trim(),
      clubName: input.clubName.trim(),
      status: "pending",
    });
  }

  listEntries(status?: "pending" | "approved" | "rejected") {
    return this.repository.find({
      where: status ? { status } : {},
      order: { createdAt: "DESC" },
    });
  }

  async approveEntry(id: string): Promise<WaitlistEntryEntity> {
    const entry = await this.requireEntry(id);

    if (entry.status !== "pending") {
      throw new ConflictException({
        code: "waitlist_not_pending",
        message: "Waitlist entry is not pending",
      });
    }

    let club = await this.clubsService.findBySlugLikeName(entry.clubName);
    if (!club) {
      club = await this.clubsService.createDraftClub({ name: entry.clubName });
    }

    const inviteToken = randomUUID();
    entry.status = "approved";
    entry.inviteToken = inviteToken;
    await this.repository.save(entry);

    const loginUrl = `https://${club.slug}.nasaq.com/login`;
    await this.smsProvider.sendMessage(
      entry.phone,
      `Welcome to Nasaq! Your club "${club.name}" is ready. Sign in at ${loginUrl}`,
    );

    return entry;
  }

  async rejectEntry(id: string): Promise<WaitlistEntryEntity> {
    const entry = await this.requireEntry(id);

    if (entry.status !== "pending") {
      throw new ConflictException({
        code: "waitlist_not_pending",
        message: "Waitlist entry is not pending",
      });
    }

    entry.status = "rejected";
    return this.repository.save(entry);
  }

  private async requireEntry(id: string): Promise<WaitlistEntryEntity> {
    const entry = await this.repository.findOne({ where: { id } });
    if (!entry) {
      throw new NotFoundException({
        code: "waitlist_not_found",
        message: "Waitlist entry not found",
      });
    }

    return entry;
  }
}
