import Joi from "joi";


const createOrderValidation = Joi.object({
    shippingAddress: Joi.object({
        street: Joi.string().trim().min(3).required(),
        city: Joi.string().trim().required(),
        state: Joi.string().trim().optional(),
        postalCode: Joi.string().trim().optional(),
        country: Joi.string().trim().required(),
        phone: Joi.string().pattern(/^\+?[0-9]{10,15}$/).required().messages({
            "string.pattern.base": "Invalid phone number",
        }),
    }),
    paymentMethod: Joi.string().valid("cash", "card").default("cash"),
}).options({ allowUnknown: false });

const updateOrderStatusValidation = Joi.object({
    status: Joi.string().valid("processing", "shipped", "delivered").required().messages({
        "any.only": "Invalid order status",
        "any.required": "Status is required"}),
}).options({ allowUnknown: false })


export {
    createOrderValidation,
    updateOrderStatusValidation
}