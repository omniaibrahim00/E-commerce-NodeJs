import { AppError } from "../utils/appError.js";



export const validate = (schema) => {
    return (req, res, next) => {
        const dataToValidate = {
            ...req.body,
            ...req.params,
            ...req.query
        };
        if (req.file) dataToValidate.file = req.file; 
        if (req.files) dataToValidate.files = req.files;
        let { error } = schema.validate(dataToValidate, { abortEarly: false, convert: true, allowUnknown: true, stripUnknown: true  });
        if (error) {
            let errMesgs = error.details.map(err => err.message);
            return next(new AppError(errMesgs, 401));
        }
        next();
    };
};