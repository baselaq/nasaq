import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { PushDeviceEntity } from "./entities/push-device.entity.js";
import { MockPushProvider } from "./providers/mock-push.provider.js";
import { PushController } from "./push.controller.js";
import { PushService } from "./push.service.js";

@Module({
  imports: [TypeOrmModule.forFeature([PushDeviceEntity])],
  controllers: [PushController],
  providers: [PushService, MockPushProvider],
  exports: [PushService],
})
export class PushModule {}
