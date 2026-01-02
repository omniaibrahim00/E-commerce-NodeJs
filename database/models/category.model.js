import { model, Schema } from "mongoose";
import slugify from "slugify";
import { SubCategory } from "./subcategory.model.js";
import fs from "fs";
import path from "path";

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
        lowercase: true
    },
    image: {
        type: String,
        default: null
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


schema.virtual('imageUrl').get(function () {
    if (!this.image) return null;
    return `${process.env.BASE_URL}/categories/${this.image}`;
});

schema.pre("findOneAndDelete", async function (next) {
    const category = await this.model.findOne(this.getFilter());
    if (!category) return next();
    const subcategories = await SubCategory.find({ category: category._id });
    subcategories.forEach( subcategory => {
        if (subcategory.image) {
            const imagePath = path.join("uploads", "subcategories", subcategory.image);
            if (fs.existsSync(imagePath))  fs.unlinkSync(imagePath);
        }
    });
    await SubCategory.deleteMany({ category: category._id });
    next();    
    
});

export const Category = model('Category', schema);