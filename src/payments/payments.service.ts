import { HttpStatus, Inject, Injectable, RawBodyRequest } from '@nestjs/common';
import { envs } from '../config/envs.js';
import Stripe from 'stripe'
import { BookPaymentSessionDto, PaymentSessionDto } from './dto/payment-session.dto.js';
import { Request, Response } from 'express';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import { NATS_SERVICE } from '../config/service.js';

@Injectable()
export class PaymentsService {
    private readonly stripe = new Stripe(envs.stripeSecret)
    constructor(@Inject(NATS_SERVICE) private readonly client: ClientProxy) { }

   /*  async createPaymentSession(paymentSessionDto: PaymentSessionDto) {
        const { currency, items, orderId } = paymentSessionDto;
        const lineItems = items.map((item) => {
            return {
                price_data: {
                    currency: currency,
                    product_data: {
                        name: item.name
                    },
                    unit_amount: Math.round(item.price * 100)
                },
                quantity: item.quantity
            };
        });

        const session = await this.stripe.checkout.sessions.create({
            payment_intent_data: {
                metadata: { orderId: orderId, }
            },
            line_items: lineItems,
            mode: 'payment',
            success_url: envs.stripeSuccessUrl,
            cancel_url: envs.stripeCancelUrl
        });

        if (!session.url) {
            throw new RpcException({
                status: HttpStatus.BAD_REQUEST,
                message: "Could not create the payment session"
            })
        }
        return {
            success_url: session.success_url,
            cancel_url: session.cancel_url,
            url: session.url
        };
    } */

    async createBookPaymentSession(bookPaymentSessionDto: BookPaymentSessionDto) {
        const { currency, items, orderId } = bookPaymentSessionDto;
        const lineItems = items.map((item) => {
            return {
                price_data: {
                    currency: currency,
                    product_data: {
                        name: `${item.title} - ${item.author}`
                    },
                    unit_amount: Math.round(item.price * 100)
                },
                quantity: item.quantity
            };
        });

        const session = await this.stripe.checkout.sessions.create({
            payment_intent_data: {
                metadata: { orderId: orderId, }
            },
            line_items: lineItems,
            mode: 'payment',
            success_url: envs.stripeSuccessUrl,
            cancel_url: envs.stripeCancelUrl
        });

        if (!session.url) {
            throw new RpcException({
                status: HttpStatus.BAD_REQUEST,
                message: "Could not create the payment session"
            })
        }
        return {
            success_url: session.success_url,
            cancel_url: session.cancel_url,
            url: session.url
        };
    }

    stripeWebhook(req: RawBodyRequest<Request>, res: Response) {
        const sig = req.headers['stripe-signature'];

        if (!sig || !req.rawBody) {
            return res.status(400).send('Webhook Error: missing signature or raw body')
        }

        let event: Stripe.Event;

        try {
            event = this.stripe.webhooks.constructEvent(
                req.rawBody,
                sig,
                envs.stripeEndpointsecret
            );
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Unknown error'
            console.log(message);
            return res.status(400).send(`Webhook Error: ${message}`)
        }

        switch (event.type) {
            case 'charge.succeeded': {
                const chargeSucceeded = event.data.object;
                console.log({ metadata: chargeSucceeded.metadata });
                const payload = {
                    stripePaymentId: chargeSucceeded.id,
                    orderId: chargeSucceeded.metadata.orderId,
                    receiptUrl: chargeSucceeded.receipt_url
                };

                console.log(payload);
                this.client.emit('payment.succeeded', payload);
                break;
            }
            default:
                console.log(`Event ${event.type} not handled`);
        }

        return res.status(200).json({ received: true })
    }
}
