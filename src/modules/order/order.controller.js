import mongoose from "mongoose";
import { AppError } from "../../utils/appError.js";
import { catchError } from "../../middleware/catchError.js";
import { Cart } from "../../../database/models/cart.model.js";
import { Order } from "../../../database/models/order.model.js";
import { decrementStock, buildOrderItems, rollbackStock } from "./order.helpers.js";




const createOrder = catchError(async (req, res, next) => {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
        const cart = await Cart.findOne({ user: req.user._id }).session(session);
        if (!cart || cart.cartItems.length === 0)
            throw new AppError("Cart is empty", 400);
        const shippingAddress = req.body.shippingAddress;
        if (!shippingAddress)  throw new AppError("Shipping address is required", 400);

        const orderItems = await buildOrderItems(cart.cartItems);
        const paymentMethod = req.body.paymentMethod || "cash";
        const orderStatus = paymentMethod === "cash" ? "confirmed" : "pending";
        const order = await Order.create(
            [{
                user: req.user._id, orderItems, shippingAddress, 
                subtotal: cart.totalCartPrice,
                discount: cart.discount || 0, 
                totalAmount: cart.totalCartPriceAfterDiscount || cart.totalCartPrice,
                paymentMethod, orderStatus, paymentStatus: "pending",
                createdBy: req.user._id,
            }], { session }
        );
        await decrementStock(session, cart.cartItems);
        await Cart.deleteOne({ _id: cart._id }).session(session);
        await session.commitTransaction();
        session.endSession();
        res.status(201).json({ message: "Order placed successfully", order: order[0] });
    } catch (error) {
        await session.abortTransaction();
        session.endSession();
        next(error);
    }
});

const getUserOrders = catchError(async (req, res, next) => {
    const orders = await Order.find({ user: req.user._id }).sort({createdAt: -1});
    res.status(200).json({ results: orders.length, orders });
});

const getOrderById = catchError(async (req, res, next) => {
    const order = await Order.findById(req.params.id).populate("orderItems.product", "name price image");
    if (!order) return next(new AppError("Order not found", 404));
    if (order.user.toString() !== req.user._id.toString() && req.user.role !== "admin")
        return next(new AppError("Not authorized to access this order.", 403));
    res.status(200).json({ order });
});

const cancelOrder = catchError(async (req, res, next) => {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
        const order = await Order.findById(req.params.id).session(session);
        if (!order) throw new AppError("Order not found", 404);
        if (order.user.toString() !== req.user._id.toString())
            throw new AppError("Not authorized", 403);
        if (!["pending", "confirmed"].includes(order.orderStatus)) {
            throw new AppError("Cannot cancel this order", 400);
        }
        await rollbackStock(order, session);
        order.orderStatus = "cancelled";
        order.cancelledAt = Date.now();
        if (order.paymentStatus === "paid") {
            order.paymentStatus = "refunded";
            // call Stripe refund async
            // await enqueueRefundJob(order);
        }
        await order.save({session});
        await session.commitTransaction();
        session.endSession();
        res.status(200).json({ message: "Order cancelled", order });

    } catch (err) {
        await session.abortTransaction();
        session.endSession();
        next(err);
    }
});

const updateOrderStatus = catchError(async (req, res, next) => {
    const { status } = req.body;
    const allowedStatuses = ["processing", "shipped", "delivered"];
    if (!allowedStatuses.includes(status))  return next(new AppError("Invalid status", 400));
    const order = await Order.findById(req.params.id);
    if (!order) return next(new AppError("Order not found", 404));
    order.orderStatus = status;
    if (status === "delivered") {
        order.deliveredAt = Date.now();
    }
    await order.save();
    res.status(200).json({ message: "Order status updated", order });
});

const getAllOrders = catchError(async (req, res, next) => {
    const orders = await Order.find().populate("user", "name email").sort({ createdAt: -1 });
    res.status(200).json({ results: orders.length, orders });
});


const markCodAsPaid = catchError(async (req, res, next) => {
    const order = await Order.findById(req.params.id);
    if (!order) return next(new AppError("Order not found", 404));

    if (order.paymentMethod !== "cash")
        return next(new AppError("Not a COD order", 400));
    if (order.orderStatus !== "delivered")
        return next(new AppError("Order not delivered yet", 400));

    order.paymentStatus = "paid";
    order.paidAt = Date.now();

    await order.save();
    res.status(200).json({message: "COD payment confirmed", order});
});

const confirmDelivery = catchError(async (req, res, next) => {
    const order = await Order.findById(req.params.id);
    if (!order) return next(new AppError("Order not found", 404));

    if (order.orderStatus !== "shipped")  return next(new AppError("Order is not shipped yet", 400));
    order.orderStatus = "delivered";
    order.deliveredAt = Date.now();

    await order.save();  
    res.status(200).json({message: "Order marked as delivered", order});
});





export { 
    createOrder, 
    getUserOrders, 
    getOrderById, 
    cancelOrder,
    updateOrderStatus,
    getAllOrders,
    markCodAsPaid,
    confirmDelivery
};
