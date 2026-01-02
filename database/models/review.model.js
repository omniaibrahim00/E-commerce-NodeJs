import { model, Schema } from "mongoose";
import { Product } from "./product.model.js";


const schema = new Schema({
    comment: {
        type: String,
        required: true,
        trim: true,
        minlength: [5, 'Review comment too short'],
        maxlength: [1000, 'Review comment too long']
    },
    rating: {
        type: Number,
        min: 1,
        max: 5,
        required: true
    },
    user: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    product: {
        type: Schema.Types.ObjectId,
        ref: 'Product',
        required: true
    }
    
}, { timestamps: true, versionKey: false });


// One user can review a product only once
schema.index({ user: 1, product: 1 }, { unique: true });

async function calcAverageRatings(productId) {
    const stats = await Review.aggregate([
        { $match: { product: productId } },
        {$group: {
            _id: "$product",
            avgRating: { $avg: "$rating" },
            ratingsQuantity: { $sum: 1 },
        }},
    ]);

    if (stats.length > 0) {
        await Product.findByIdAndUpdate(productId, {
            ratingsAverage: Math.round(stats[0].avgRating * 10) / 10,
            ratingsQuantity: stats[0].ratingsQuantity
        });
    } else {
        await Product.findByIdAndUpdate(productId, {ratingsAverage: 4.5, ratingsQuantity: 0});
    }
}

schema.post("save", function () {
    calcAverageRatings(this.product);
});
schema.post("findOneAndUpdate", async function (doc) {
    if (doc) await calcAverageRatings(doc.product);
});
schema.post("findOneAndDelete", async function (doc) {
    if (doc) await calcAverageRatings(doc.product);
});


schema.pre(/^find/, function (next) {
    this.populate("user", "name").populate("product", "name price");
    next();
});

export const Review = model('Review', schema);