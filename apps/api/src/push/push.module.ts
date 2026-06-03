import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { PushDeviceEntity } from "./entities/push-device.entity.js";
import { MockPushProvider } from "./providers/mock-push.provider.js";
import { PushNotificationListener } from "./push-notification.listener.js";
import { PushController } from "./push.controller.js";
import { PushService } from "./push.service.js";

@Module({
  imports: [TypeOrmModule.forFeature([PushDeviceEntity])],
  controllers: [PushController],
  providers: [PushService, MockPushProvider, PushNotificationListener],
  exports: [PushService],
})
export class PushModule {}
