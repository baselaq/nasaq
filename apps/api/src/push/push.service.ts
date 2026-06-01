import { Inject, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { PushDeviceEntity, type PushPlatform } from "./entities/push-device.entity.js";
import { MockPushProvider } from "./providers/mock-push.provider.js";

@Injectable()
export class PushService {
  constructor(
    @InjectRepository(PushDeviceEntity)
    private readonly deviceRepository: Repository<PushDeviceEntity>,
    @Inject(MockPushProvider) private readonly pushProvider: MockPushProvider,
  ) {}

  async registerDevice(input: {
    clubId: string;
    userId: string;
    deviceToken: string;
    platform?: PushPlatform;
  }): Promise<PushDeviceEntity> {
    const existing = await this.deviceRepository.findOne({
      where: { userId: input.userId, deviceToken: input.deviceToken },
    });

    if (existing) {
      existing.clubId = input.clubId;
      existing.platform = input.platform ?? existing.platform;
      return this.deviceRepository.save(existing);
    }

    return this.deviceRepository.save({
      clubId: input.clubId,
      userId: input.userId,
      deviceToken: input.deviceToken,
      platform: input.platform ?? "unknown",
    });
  }

  async notifyUser(
    clubId: string,
    userId: string,
    title: string,
    body: string,
    data?: Record<string, string>,
  ): Promise<void> {
    const devices = await this.deviceRepository.find({
      where: { clubId, userId },
    });

    await Promise.all(
      devices.map((device) =>
        this.pushProvider.send(device.deviceToken, { title, body, data }),
      ),
    );
  }

  async notifyClubAdmins(
    clubId: string,
    title: string,
    body: string,
    data?: Record<string, string>,
  ): Promise<void> {
    const devices = await this.deviceRepository.find({ where: { clubId } });
    await Promise.all(
      devices.map((device) =>
        this.pushProvider.send(device.deviceToken, { title, body, data }),
      ),
    );
  }
}
