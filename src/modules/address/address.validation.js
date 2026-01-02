import Joi from "joi";


const addAddressValidation = Joi.object({
    street: Joi.string().trim().min(1).max(255).required().messages({
        "string.empty": "Street is required",
        "string.min": "Street must be at least 1 character",
        "string.max": "Street must not exceed 255 characters",
    }),
    city: Joi.string().trim().min(1).max(100).required().messages({
        "string.empty": "City is required",
        "string.min": "City must be at least 1 character",
        "string.max": "City must not exceed 100 characters",
    }),
    postalCode: Joi.string().trim().max(20).optional().allow("").messages({
        "string.max": "Postal code must not exceed 20 characters",
    }),
    country: Joi.string().trim().min(1).max(100).required().messages({
        "string.empty": "Country is required",
        "string.min": "Country must be at least 1 character",
        "string.max": "Country must not exceed 100 characters",
    }),
    phone: Joi.string().trim().max(20).optional().allow("").messages({
        "string.max": "Phone number must not exceed 20 characters",
    }),
    isDefault: Joi.boolean().optional(),

}).options({ allowUnknown: false });

const updateAddressValidation = Joi.object({
    street: Joi.string().trim().min(2).max(200),
    city: Joi.string().trim().min(2).max(100),
    postalCode: Joi.string().trim().max(20),
    country: Joi.string().trim().min(2).max(100),
    phone: Joi.string().trim().pattern(/^\+?[1-9]\d{1,14}$/).messages({
        "string.pattern.base": "Invalid phone number format",
    }),
    isDefault: Joi.boolean(),

}).options({ allowUnknown: false });


const addressIdValidation = Joi.object({
    addressId: Joi.string().hex().length(24).required().messages({
        "string.hex": "Invalid address ID format",
        "string.length": "Address ID must be a valid 24-character hex string",
        "any.required": "Address ID is required",
    }),
});

export { 
    addAddressValidation, 
    updateAddressValidation,
    addressIdValidation 
};
