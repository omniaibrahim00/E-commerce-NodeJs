import Joi from 'joi';

const signupValidation = Joi.object({
    name: Joi.string().trim().min(2).max(50).required()
        .messages({'string.empty': 'Name is required', 'string.min': 'Name must be at least 2 characters long',}),

    email: Joi.string().email().required()
        .messages({'string.email': 'Please provide a valid email address', 'any.required': 'Email is required',}),

    password: Joi.string().min(6).max(128).required()
        .messages({'string.min': 'Password must be at least 6 characters long', 'any.required': 'Password is required',}),
});

const signinValidation = Joi.object({
    email: Joi.string().email().required()
        .messages({'string.email': 'Invalid email format', 'any.required': 'Email cannot be empty'}),

    password: Joi.string().required()
        .messages({'string.empty': 'Password cannot be empty','any.required': 'Password is required'}),
});

const changePasswordValidation = Joi.object({
    currentPassword: Joi.string().required().messages({'string.empty': 'Current password is required'}),

    newPassword: Joi.string().min(8).max(128).pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/)
        .required().messages({'string.pattern.base':'Password must include at least one uppercase letter, one lowercase letter, one number, and one special character',}),

    confirmPassword: Joi.string().valid(Joi.ref('newPassword')).required().messages({'any.only': 'Password confirmation does not match'}),
});

export {
    signupValidation,
    signinValidation,
    changePasswordValidation
}
