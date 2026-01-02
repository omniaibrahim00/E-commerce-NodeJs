import { model, Schema } from "mongoose";


const schema = new Schema({
    code: {
        type: String,
        required: true,
        unique: [true, 'Coupon code must be unique'],
    },
    expires: Date,
    discount: {
        type: Number,
        required: true,
    },
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
    
}, { timestamps: true, versionKey: false });

export const Coupon = model('Coupon', schema);