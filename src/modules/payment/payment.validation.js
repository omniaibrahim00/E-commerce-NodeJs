import Joi from "joi";


const stripeSessionValidation = Joi.object({
    orderId: Joi.string().hex().length(24).required().messages({
        "string.hex": "Invalid order ID",
        "string.length": "Invalid order ID length",
        "any.required": "Order ID is required",
    }),

});

export {
    stripeSessionValidation
}