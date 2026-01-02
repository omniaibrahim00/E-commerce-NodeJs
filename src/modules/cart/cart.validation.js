import Joi from "joi";


const updateQuantityValidation = Joi.object({
    quantity: Joi.number().integer().min(1).required().messages({
        "number.base": "Quantity must be a number",
        "number.min": "Quantity must be at least 1",
        "any.required": "Quantity is required",
    }),
}).options({ allowUnknown: false });

const addProductValidation = Joi.object({
    productId: Joi.string().hex().length(24).required()
  
});

const itemIdValidation = Joi.object({
    itemId: Joi.string().hex().length(24).required()
  
});

const couponCodeValidation = Joi.object({
    code: Joi.string().trim().min(3).max(30).required().messages({
        "string.empty": "Coupon code is required",
        "string.min": "Coupon code must be at least 3 characters",
        "string.max": "Coupon code must not exceed 30 characters",
    }),
}).options({ allowUnknown: false });

export {
    updateQuantityValidation,
    couponCodeValidation,
    addProductValidation,
    itemIdValidation
};
