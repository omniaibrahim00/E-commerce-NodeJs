import { Order } from "../../../database/models/order.model.js";
import { getStripe } from "../../config/stripe.js";



const stripeWebhook = async (req, res) => {
    const stripe = getStripe();
    const sig = req.headers["stripe-signature"];
    let event;
    try {
        event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
    } catch (err) {
        console.error("Stripe webhook signature error: ", err.message)
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    try {
        switch(event.type){

            case "checkout.session.completed": {
                const session = event.data.object;
                const orderId = session.metadata.orderId;
                if (!orderId) break;

                const order = await Order.findById(orderId);
                if (!order)  break;

                if (order.paymentMethod !== "card") break;
                if (order.paymentStatus == "paid") break;
                if (order.orderStatus == "cancelled") break;

                const amountPaid = session.amount_total / 100;
                if (amountPaid !== order.totalAmount) {
                    console.error("Stripe amount mismatch", {orderId, amountPaid, expected: order.totalAmount});
                    break;
                }
                order.paymentStatus = "paid";
                order.orderStatus = "confirmed";
                order.paymentProvider = "stripe";
                order.paymentIntentId = session.payment_intent;
                order.paidAt = Date.now();
            
                await order.save();
                break;
            }

            case "payment_intent.payment_failed": {
                const intent = event.data.object;
                const orderId = intent.metadata?.orderId;

                if (!orderId) break;

                await Order.findByIdAndUpdate(orderId, { paymentStatus: "failed"});
                break;
            }

            // case "charge.refunded": {
            //     const charge = event.data.object;
            //     const paymentIntentId = charge.payment_intent;

            //     await Order.findOneAndUpdate(
            //         { paymentIntentId },
            //         {
            //             paymentStatus: "refund",
            //             refundedAt: Date.now(),
            //         }
            //     );
            //     break;
            // }

            case "checkout.session.expired": {
                const session = event.data.object;
                const orderId = session.metadata?.orderId;

                if (!orderId) break;

                await Order.findByIdAndUpdate(orderId, { paymentStatus: "failed"});
                break;

            }

            default: 
            console.log(`Unhandled stripe event: ${event.type}`);
        }
        
    } catch (err) {
        console.error("Stripe webhook handler error: ", err);
    }

    res.status(200).json({ received: true });
};

export {
    stripeWebhook
}