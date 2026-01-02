import Joi from "joi";


const createCouponValidation = Joi.object({
    code: Joi.string().trim().uppercase().min(3).max(30).required().messages({
        "string.empty": "Coupon code is required",
        "string.min": "Coupon code must be at least 3 characters",
        "string.max": "Coupon code must not exceed 30 characters",
   }),
    expires: Joi.date().greater("now").required().messages({
        "date.base": "Expires must be a valid date"}),  
    discount: Joi.number().min(0).max(100).required().messages({
        "number.base": "Discount must be a number",
        "number.min": "Discount cannot be less than 0",
        "number.max": "Discount cannot exceed 100",
        "any.required": "Discount is required",
    }),

}).options({ allowUnknown: false });

const updateCouponValidation = Joi.object({
    code: Joi.string().trim().min(3).max(30).messages({
        "string.min": "Coupon code must be at least 3 characters",
        "string.max": "Coupon code must not exceed 30 characters",
    }),
    expires: Joi.date().greater("now").messages({
        "date.base": "Expires must be a valid date"}),  
    discount: Joi.number().min(0).max(100).messages({
        "number.base": "Discount must be a number",
        "number.min": "Discount cannot be less than 0",
        "number.max": "Discount cannot exceed 100"
    }),

}).min(1).options({ allowUnknown: false });



const couponIdValidation = Joi.object({
    id: Joi.string().hex().length(24).required().messages({
        "string.hex": "Invalid coupon ID format",
        "string.length": "Coupon ID must be 24 hex characters",
        "any.required": "Coupon ID is required",
    }),
});

export { 
    createCouponValidation,
    updateCouponValidation, 
    couponIdValidation 
};
