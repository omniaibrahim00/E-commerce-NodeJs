import { model, Schema } from "mongoose";
import slugify from "slugify";


const schema = new Schema({
    name: {
        type: String,
        required: true,
        unique: [true, 'Brand name must be unique'],
        trim: true,
        minlength: [2, 'Brand name too short'],
    },
    slug: {
        type: String,
        lowercase: true,
        index: true,
    },
    logo: {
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

schema.virtual('logoUrl').get(function () {
    if (!this.logo) return null;
    return `${process.env.BASE_URL}/brands/${this.logo}`;
});

export const Brand = model('Brand', schema);