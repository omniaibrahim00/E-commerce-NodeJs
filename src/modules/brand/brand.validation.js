import Joi from 'joi';

const addBrandValidation = Joi.object({
  name: Joi.string().min(2).max(50).trim().required().messages({
    'string.empty': 'Brand name is required',
    'string.min': 'Brand name must be at least 2 characters',
    'any.required': 'Brand name is required'
  }),
}).optional({ allowUnKnown: true });

const updateBrandValidation = Joi.object({
  name: Joi.string().min(2).max(50).trim().optional(),

}).options({ allowUnknown: false });

export {
  addBrandValidation,
  updateBrandValidation
};
