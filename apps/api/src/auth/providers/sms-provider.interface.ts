export interface SmsProvider {
  sendOtp(phone: string, code: string): Promise<void>;
  sendMessage(phone: string, message: string): Promise<void>;
  sendPaymentReminder?(
    phone: string,
    message: string,
    invoiceId: string,
    reminderType: string,
  ): Promise<void>;
}

export const SMS_PROVIDER = Symbol("SMS_PROVIDER");
