import { AppError } from "../utils/appError.js";


export function catchError(fn) {
    return function(req, res, next) {
        fn(req, res, next).catch(err => {
            next(new AppError(err.message, 500));  
        });
    }
}
