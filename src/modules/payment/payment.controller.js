import { Order } from "../../../database/models/order.model.js";
import { catchError } from "../../middleware/catchError.js";
import { AppError } from "../../utils/appError.js";



const createStripeSession = catchError(async (req, res, next) => {
    const order = await Order.findById(req.params.orderId);
    if (!order) return next(new AppError("Order not found", 404));

    if (order.paymentMethod !== "card")   return next(new AppError("Not a card order", 400));
    if (order.paymentStatus === "paid")  return next(new AppError("Order already paid", 404));
    if (order.orderStatus !== "pending") return next(new AppError("Order is not payable", 400));


    const session = await stripe.checkout.sessions.create({
        mode: "payment",
        payment_method_types: ["card"],
        line_items: [
            {
                price_data: {
                    currency: "egp",
                    unit_amount: order.totalAmount * 100,
                    product_data: {
                        name: `Order #${order._id}`,
                    },
                },
                quantity: 1,
            },
        ],
        metadata: {
            orderId: order._id.toString(),
        },
        success_url: `${process.env.CLIENT_URL}/payment-success`,
        cancel_url: `${process.env.CLIENT_URL}/cart`,
        customer_email: req.user.email,
    });

    res.json({ url: session.url });
  
});

export {
    createStripeSession
}