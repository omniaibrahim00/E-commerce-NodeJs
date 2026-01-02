import Joi from 'joi';
import mongoose from 'mongoose';

const objectId = (value, helpers) => {
  if (!mongoose.Types.ObjectId.isValid(value)) {
    return helpers.message('Invalid MongoDB ObjectId');
  }
  return value;
};

const createUser = Joi.object({
    name: Joi.string().trim().min(2).max(50).required()
        .messages({'string.empty': 'User name is required', 'string.min': 'User name must be at least 2 characters long',}),

    email: Joi.string().email().required().messages({'string.email': 'Invalid email format', 'any.required': 'Email is required'}),

    password: Joi.string().min(8).pattern(/^(?=.*[A-Za-z])(?=.*\d)/).max(128).required()
        .messages({'string.min': 'Password must be at least 8 characters long', 'any.required': 'Password cannot be empty',}),

}).options({ allowUnknown: false});

const addUserValidation = createUser;

const updateUserByAdminValidation = Joi.object({
    name: Joi.string().trim().min(2).max(50),
    email: Joi.string().email(),
    role: Joi.string().valid('user', 'admin', 'manager', 'hr'),
    isBlocked: Joi.boolean(),
}).options({ allowUnknown: false});


const createUserByAdminValidation = createUser.append({
    role: Joi.string().valid('user', 'manager', 'hr').required(),
});

const idParamValidation = Joi.object({
    id: Joi.string().custom(objectId).required(),
});

export {
    addUserValidation,
    updateUserByAdminValidation,
    createUserByAdminValidation,
    idParamValidation
}
