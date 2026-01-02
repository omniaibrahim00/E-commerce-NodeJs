import { Worker } from "bullmq";
import IORedis from "ioredis";
import { Order } from "../../database/models/order.model.js";
import { getStripe } from "../config/stripe.js";



const connection = new IORedis(process.env.REDIS_URL);
const stripe = getStripe();

export const refundWorker = new Worker(
    "refund-queue", 
    async job => {
        const { orderId } = job.data;
        const order = await Order.findById(orderId);
        if (!order) return;

        // Idempotency guard
        if (order.paymentStatus !== "refund_pending") return;
        if (order.paymentProvider === "stripe") {
            await stripe.refunds.create({
                payment_intent: order.paymentIntentId,
            });
        }
    },
    {connection, concurrency: 5}
);