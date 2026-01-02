import { model, Schema } from "mongoose";
import bcrypt from 'bcrypt';



const schema = new Schema({
    name: {
        type: String,
        required: true,
        unique: [true, 'User name must be unique'],
        trim: true,
        minlength: [2, 'User name too short'],
    },
    email: {
        type: String,
        required: true,
        unique: [true, 'Email must be unique'],
        trim: true,
    },
    password: {
        type: String,
        required: true,
        minlength: [6, 'Password too short'],
    },
    role: {
        type: String,
        enum: ['user', 'admin', 'manager'],
        default: 'user'
    },
    confirmEmail: {
        type: Boolean,
        required: true,
        default: false
    },
    passwordChangedAt: Date,
    isBlocked: {
        type: Boolean,
        default: false
    },
    wishlist: [{
        type: Schema.Types.ObjectId,
        ref: 'Product'
    }],
    addresses: [{
        street: { type: String, trim: true, required: true},
        city: { type: String, trim: true, required: true},
        postalCode: String,
        country: { type: String, trim: true, required: true},
        isDefault: { type: Boolean, default: false },
        phone: {
            type: String,
            trim: true,
            required: true,
            validate: {
                validator: function(v) {
                    return /^(?:\+20|0)?1[0-2,5]\d{8}$/.test(v);
                },
                message: props => `${props.value} is not a valid phone number!`
            }
        },
    }]
}, { timestamps: true, versionKey: false });

schema.pre('save', function(next) {
    if (!this.isModified('password')) return next(); 
    this.password = bcrypt.hashSync(this.password, 10);
    next();
})

schema.pre("findOneAndUpdate", async function (next) {
    const update = this.getUpdate();
    if (!update) return next();

    const plainPassword = update.password || update.$set?.password;
    if (plainPassword) {
      const hash = await bcrypt.hash(plainPassword, 10);
      if (update.password) update.password = hash;
      if (update.$set) update.$set.password = hash;
      if (update.$set) update.$set.passwordChangedAt = Date.now();
    }

    next();
  
});

schema.index({ email: 1 });
schema.index({ name: 1 });


export const User = model('User', schema);