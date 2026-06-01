import { Injectable, Logger } from "@nestjs/common";

export type PushPayload = {
  title: string;
  body: string;
  data?: Record<string, string>;
};

@Injectable()
export class MockPushProvider {
  private readonly logger = new Logger(MockPushProvider.name);
  lastPayload?: PushPayload;
  lastDeviceToken?: string;

  async send(deviceToken: string, payload: PushPayload): Promise<void> {
    this.lastDeviceToken = deviceToken;
    this.lastPayload = payload;
    this.logger.log(
      `Mock push to ${deviceToken}: ${payload.title} — ${payload.body}`,
    );
  }
}
