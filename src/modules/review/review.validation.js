import Joi from "joi";

const addReviewValidation = Joi.object({
    comment: Joi.string().trim().min(3).max(1000).required().messages({
        "string.empty": "Comment is required",
        "string.min": "Comment must be at least 3 characters long",
        "string.max": "Comment must not exceed 1000 characters"
      }),

    rating: Joi.number().min(1).max(5).precision(1).required().messages({
        "number.base": "Rate must be a number between 1 and 5",
        "number.min": "Minimum rating is 1",
        "number.max": "Maximum rating is 5",
        "any.required": "Rating is required"
      }),

    product: Joi.string().hex().length(24).required().messages({
        "string.hex": "Invalid product ID format",
        "any.required": "Product ID is required"
      }),
}).options({ allowUnknown: false });

const updateReviewValidation = Joi.object({
  rating: Joi.number().min(1).max(5),
  comment: Joi.string().trim().min(3).max(1000),

}).min(1)
.options({ allowUnknown: false });


// const reviewIdValidation = Joi.object({
//     id: Joi.string().hex().length(24).required().messages({
//         "string.hex": "Invalid review ID format",
//         "string.length": "Review ID must be a valid 24-character hex string",
//         "any.required": "Review ID is required"
//       }),
// });

// const productIdValidation = Joi.object({
//     productId: Joi.string().hex().length(24).required().messages({
//         "string.hex": "Invalid product ID format",
//         "string.length": "Product ID must be a valid 24-character hex string",
//         "any.required": "Product ID is required",
//      }),
// });


export {
  addReviewValidation,
  updateReviewValidation
}
