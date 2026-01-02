import { model, Schema } from "mongoose";
import slugify from "slugify";


const schema = new Schema({
    name: {
        type: String,
        required: true,
        unique: [true, 'Category name must be unique'],
        trim: true,
        minlength: [2, 'Category name too short'],
    },
    slug: {
        type: String,
        index: true,
        lowercase: true,
    },
    image: {
        type: String,
        default: null
    },
    category: {
        type: Schema.Types.ObjectId,
        ref: 'Category',
        required: true
    },
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        immutable: true
    }

}, { timestamps: true, versionKey: false, toJSON: { virtuals: true }, toObject: { virtuals: true } });

schema.pre('save', function (next) {
    if (this.isModified('name')) {
        this.slug = slugify(this.name, { lower: true });
    }
    next();
});

schema.virtual("imageUrl").get(function () { 
    if (!this.image) return null;
    return `${process.env.BASE_URL}/subcategories/${this.image}`;
});

schema.index({ name: 1, category: 1 }, { unique: true });

export const SubCategory = model('SubCategory', schema);