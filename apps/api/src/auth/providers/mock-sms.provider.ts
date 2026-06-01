import { Injectable } from "@nestjs/common";
import type { SmsProvider } from "./sms-provider.interface.js";

@Injectable()
export class MockSmsProvider implements SmsProvider {
  lastPhone?: string;
  lastCode?: string;
  lastMessage?: string;

  async sendOtp(phone: string, code: string): Promise<void> {
    this.lastPhone = phone;
    this.lastCode = code;
  }

  async sendMessage(phone: string, message: string): Promise<void> {
    this.lastPhone = phone;
    this.lastMessage = message;
  }

  async sendPaymentReminder(
    phone: string,
    message: string,
    _invoiceId: string,
    _reminderType: string,
  ): Promise<void> {
    this.lastPhone = phone;
    this.lastMessage = message;
  }
}
