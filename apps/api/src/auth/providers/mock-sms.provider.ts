import { Injectable } from "@nestjs/common";
import type { SmsProvider } from "./sms-provider.interface.js";

@Injectable()
export class MockSmsProvider implements SmsProvider {
  lastPhone?: string;
  lastCode?: string;

  async sendOtp(phone: string, code: string): Promise<void> {
    this.lastPhone = phone;
    this.lastCode = code;
  }
}
