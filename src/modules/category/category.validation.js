import Joi from 'joi';

const addCategoryValidation = Joi.object({
  name: Joi.string().min(2).max(50).required().messages({
      'string.empty': 'Category name is required',
      'string.min': 'Category name must be at least 2 characters',
      'any.required': 'Category name is required'
    }),
    
}).options({ allowUnknown: false });

const updateCategoryValidation = Joi.object({
  name: Joi.string().min(2).max(50).optional(),
  
}).options({ allowUnknown: false });



export {
    addCategoryValidation,
    updateCategoryValidation
}