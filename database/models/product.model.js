import { model, Schema } from "mongoose";
import slugify from "slugify";

const schema = new Schema({
    title: {
        type: String,
        required: true,
        trim: true,
        minlength: [2, 'Product title too short'],
    },
    slug: {
        type: String,
        index: true,
        lowercase: true
    },
    description: {
        type: String,
        required: true,
        minlength: [30, 'Description too short'],
        maxlength: [2000, 'Description too long'],
        trim: true,
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    priceAfterDiscount: {
        type: Number,
        required: true,
        min: 0
    },
    stock: {
        type: Number,
        required: true,
        min: 0
    },
    sold: {
        type: Number,
        default: 0,
        min: 0
    },
    images: {
        type: [String],
        default: []
    },
    imageCover: {
        type: String,
        required: true
    },
    category: {
        type: Schema.Types.ObjectId,
        ref: 'Category',
        required: true
    },
    subcategories: [{
        type: Schema.Types.ObjectId,
        ref: 'SubCategory',
        required: true
    }],
    brand: {
        type: Schema.Types.ObjectId,
        ref: 'Brand',
        required: true
    },
    ratingsAverage: {
        type: Number,
        min: 1,
        max: 5
    },
    ratingsQuantity: {
        type: Number,
        default: 0
    },
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        immutable: true
    },
    isActive: {
        type: Boolean,
        default: true,
        index: true
    }
}, { timestamps: true, versionKey: false, toJSON: { virtuals: true }, toObject: { virtuals: true }, id: false });

schema.pre("save", function (next) {
    if (this.isModified("title")) {
        this.slug = slugify(this.title, { lower: true });
    }
    next();
});

schema.virtual("imageCoverUrl").get(function () {
    if (!this.imageCover) return null;
    return `${process.env.BASE_URL}/products/${this.imageCover}`;
});

schema.virtual("imagesUrls").get(function () {
    if (!this.images || this.images.length === 0) return [];
    return this.images.map(img => `${process.env.BASE_URL}/products/${img}`);
});

schema.virtual('reviews', {
    ref: 'Review',
    localField: '_id',
    foreignField: 'product'
});

schema.pre("save", function (next) {
    if (this.priceAfterDiscount && this.priceAfterDiscount >= this.price) 
        return next(new Error("Discounted price must be less than original price"));
  
    next();
});

schema.pre(/^find/, function (next) {
    this.find({ isActive: { $ne: false } });
    next();
});


schema.index({ price: 1 });
schema.index({ ratingsAverage: -1 });
schema.index({ slug: 1 });

export const Product = model('Product', schema);