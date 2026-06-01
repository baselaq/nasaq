import {
  Body,
  Controller,
  Get,
  HttpCode,
  Inject,
  Param,
  Patch,
  Post,
} from "@nestjs/common";
import { Public } from "../shared/decorators/public.decorator.js";
import { VerifyPaymentDto } from "./dto/verify-payment.dto.js";
import { InvoiceResponseDto } from "./dto/invoice-response.dto.js";
import { FeeBillingService } from "./fee-billing.service.js";

@Controller("public/payment")
@Public()
export class PaymentPublicController {
  constructor(
    @Inject(FeeBillingService) private readonly feeBillingService: FeeBillingService,
  ) {}

  @Get(":token")
  getPayment(@Param("token") token: string) {
    return this.feeBillingService.getPublicPayment(token);
  }

  @Post(":token/verify")
  verifyPayment(@Param("token") token: string, @Body() body: VerifyPaymentDto) {
    return this.feeBillingService.verifyPublicPayment(token, body.phoneLast4);
  }

  @Patch(":token/mark-paid")
  @HttpCode(200)
  async markPaid(@Param("token") token: string) {
    const invoice = await this.feeBillingService.markPublicPaid(token);
    return InvoiceResponseDto.fromEntity(invoice);
  }
}
