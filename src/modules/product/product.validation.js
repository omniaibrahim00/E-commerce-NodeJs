import Joi from 'joi';

const addProductValidation = Joi.object({
  title: Joi.string().min(2).max(100).required().messages({
    'string.empty': 'Product title is required',
    'string.min': 'Title must be at least 2 characters',
    'any.required': 'Title is required'
  }),
  description: Joi.string().min(30).max(2000).required().messages({
    'string.empty': 'Product description is required',
    'string.min': 'Description must be at least 30 characters'
  }),
  price: Joi.number().positive().min(0).required().messages({
    "number.base": "Price must be a number",
    "number.positive": "Price must be greater than 0",
  }),
  priceAfterDiscount: Joi.number().positive().less(Joi.ref('price')).min(0).required().messages({
    "number.less": "Discounted price must be less than original price",
  }),
  stock: Joi.number().min(0).required().messages({
    "number.min": "Stock cannot be negative",
    "any.required": "Stock is required",
  }),
  category: Joi.string().hex().length(24).required().messages({
    "string.length": "Invalid category id",
    "any.required": "Category is required",
  }),
  subcategories: Joi.string().hex().length(24).required().messages({
    "string.length": "Invalid subcategory id",
    "any.required": "Subcategory is required",
  }),
  brand: Joi.string().hex().length(24).required().messages({
    "string.length": "Invalid brand id",
    "any.required": "Brand is required",
  })

});

const updateProductValidation = Joi.object({
  title: Joi.string().trim().min(2).max(200),
  description: Joi.string().trim().min(30).max(2000),
  price: Joi.number().positive(),
  priceAfterDiscount: Joi.number().positive().when("price", {
      is: Joi.exist(),
      then: Joi.number().less(Joi.ref("price")),
    }),
  stock: Joi.number().integer().min(0),
  category: Joi.string().hex().length(24),
  subcategories: Joi.array().items(Joi.string().hex().length(24)),
  brand: Joi.string().hex().length(24),
  
}).min(1).options({ allowUnknown: false });

export {
  addProductValidation,
  updateProductValidation
};
