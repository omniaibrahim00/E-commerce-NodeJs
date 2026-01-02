import { User } from "../../database/models/user.model.js";
import { AppError } from "../utils/appError.js";
import { catchError } from "./catchError.js";


export const checkEmail = catchError(async (req, res, next) => {
    const email = req.body.email?.trim().toLowerCase();
    if (!email) return next(new AppError('Email is required', 400));
    let isExist = await User.findOne({ email })
    if(isExist)  return next(new AppError('Email already exists', 409))
    next();
})