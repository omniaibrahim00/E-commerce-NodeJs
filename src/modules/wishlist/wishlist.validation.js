import Joi from "joi";


const productIdValidation = Joi.object({
    productId: Joi.string().hex().length(24).required().messages({
        "string.hex": "Invalid product ID format",
        "string.length": "Product ID must be a 24-character hex string",
        "any.required": "Product ID is required"
    }),
});

export { productIdValidation };
