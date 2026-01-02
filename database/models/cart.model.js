import { model, Schema } from "mongoose";


const schema = new Schema({
    user: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    cartItems: [{
        product: {
            type: Schema.Types.ObjectId,
            ref: 'Product',
            required: true
        },
        quantity: {
            type: Number,
            required: true,
            default: 1,
        },
        price: Number,

    }],
    totalCartPrice: {
        type: Number,
        required: true,
        default: 0,
    },
    discount: Number,
    totalCartPriceAfterDiscount: Number,
}, { timestamps: true, versionKey: false});


export const Cart = model('Cart', schema);