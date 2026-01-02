import { model, Schema } from "mongoose";


const orderItemSchema = new Schema({
    product: {
        type: Schema.Types.ObjectId,
        ref: "Product",
        required: true,
    },

    title: {
        type: String,
        required: true,
    },

    imageCover: {
        type: String,
        required: true,
    },

    price: {
        type: Number,
        required: true,
        min: 0,
    },

    quantity: {
        type: Number,
        required: true,
        min: 1,
    },
},{ _id: false });


const addressSchema = new Schema({
    street: String,
    city: String,
    state: String,
    postalCode: String,
    country: String,
    phone: String,
},{ _id: false });


const schema = Schema({
    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true
    },
    orderItems: {
        type: [orderItemSchema],
        required: true
    },
    shippingAddress: {
        type: addressSchema,
        required: true
    },
    subtotal: {
        type: Number,
        required: true,
        min: 0
    },
    discount: {
        type: Number,
        default: 0,
    },
    shippingFee: {
        type: Number,
        default: 0,
    },
    tax: {
        type: Number,
        default: 0,
    },
    totalAmount: {
        type: Number,
        required: true,
        min: 0,
    },
    paymentMethod: {
        type: String,
        enum: ['cash', 'card', 'wallet'],
        defult: 'cash',
        required: true,
    },
    paymentStatus: {
        type: String,
        enum: ["pending", "paid", "failed", "refunded"],
        default: "pending",
        index: true,
    },
    paymentProvider: {
        type: String, 
    },
    paymentIntentId: {
        type: String,
    },
    paidAt: Date,
    orderStatus: {
        type: String,
        enum: [
            "pending",     
            "confirmed",   
            "processing",  
            "shipped",     
            "delivered",   
            "cancelled",
            "returned",
        ],
        default: "pending",
        index: true,
    },
    deliveredAt: Date,
    cancelledAt: Date,
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
        immutable: true,
    },
    refundStatus: {
        type: String,
        enum: ["none", "pending", "completed", "failed"],
        default: "none",
    },
    refundedAt: Date,

},{ timestamps: true, versionKey: false })

schema.index({ user: 1, createdAt: -1 });
schema.index({ orderStatus: 1 });
schema.index({ paymentStatus: 1 });

export const Order = model("Order", schema)