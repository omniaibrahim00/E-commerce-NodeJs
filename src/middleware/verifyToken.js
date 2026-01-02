import jwt from "jsonwebtoken";
import AppError from "../utils/appError.js";
import { User } from "../../database/models/user.model.js";
import { catchError } from "./catchError.js";



export const verifyToken = catchError(async (req, res, next) => {
    const token = req.headers.authorization && req.headers.authorization.split(' ')[1];
    if (!token) return next(new AppError('Unauthorized', 401));
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id);
    if (!req.user) return next(new AppError('User no longer exists', 401));
    next();
  
});



