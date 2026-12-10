import { Body, Controller, Get, Post, RawBodyRequest, Req, Res } from '@nestjs/common';
import { PaymentsService } from './payments.service.js';
import Stripe from 'stripe';
import { BookPaymentSessionDto, PaymentSessionDto } from './dto/payment-session.dto.js';
import * as express from 'express'
import { MessagePattern, Payload } from '@nestjs/microservices';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) { }

  /* @MessagePattern('create.payment.session')
  createPaymentSession(@Payload() paymentSessionDto: PaymentSessionDto) {
    return this.paymentsService.createPaymentSession(paymentSessionDto);
  } */

  @MessagePattern('create.payment.session')
  createBookPaymentSession(@Payload() bookPaymentSessionDto: BookPaymentSessionDto) {
    return this.paymentsService.createBookPaymentSession(bookPaymentSessionDto);
  }

  @Get('success')
  success() {
    return {
      ok: true,
      message: 'Payment successful'
    };
  }

  @Get('cancel')
  cancel() {
    return {
      ok: true,
      message: 'Payment cancelled'
    };
  }

  @Post('webhook')
  stripeWebhook(@Res() res: express.Response, @Req() req: express.Request) {
    return this.paymentsService.stripeWebhook(req, res);
  }


}
