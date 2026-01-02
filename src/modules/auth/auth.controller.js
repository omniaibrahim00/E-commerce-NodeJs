import { User } from "../../../database/models/user.model.js";
import { catchError } from "../../middleware/catchError.js";
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { AppError } from "../../utils/appError.js";
import { sendEmails } from "../../email/email.js";


const generateToken = (user) => {
    if (!process.env.JWT_SECRET) {
        throw new AppError("JWT_SECRET environment variable is not defined");
    }
    return jwt.sign(
        { id: user._id },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE || "7d" }
    );
};


const signup = catchError(async (req, res, next) => {
    const user = new User( { ...req.body, role: 'user' });  
    await user.save();
    await sendEmails(user);
    let token = generateToken(user);
    res.status(201).json({ message: 'User registered successfully. Please confirm your email."', token, user });
});

const confirmEmail = catchError(async (req, res, next) => {
    const { token } = req.params;
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    
    if (!user) return next(new AppError("Invalid or expired confirmation link", 400));
    user.confirmEmail = true;
    await user.save();

    res.status(200).json({status: "success", message: "Email confirmed successfully.", user});
});

const signin = catchError(async (req, res, next) => {
    const { email, password } = req.body;
    let user = await User.findOne({ email}).select('+password');

    if (!user || !await bcrypt.compare(password, user.password)) 
        return next(new AppError('Invalid email or password', 401));
    if (!user.confirmEmail)
        return next(new AppError('Please confirm your email to login', 401));
    let token = generateToken(user);
    res.status(200).json({ message: 'Login successful', token, user });
});


const changePassword = catchError(async (req, res, next) => {
    const { currentPassword, newPassword, confirmPassword } = req.body;
    const id = req.user._id; // from auth middleware

    const user = await User.findById(id).select("+password");
    if (!user) return next(new AppError("User not found", 404));
  
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) return next(new AppError("Incorrect current password", 400));
  
    if (await bcrypt.compare(newPassword, user.password))
        return next(new AppError("New password must be different from old password", 400));

    if ( user.name && newPassword.toLowerCase().includes(user.name?.toLowerCase()) )
        return next(new AppError("Password must not contain your name", 400));
  
    if (newPassword !== confirmPassword)
        return next(new AppError("New passwords do not match", 400));

    const strongPasswordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;
    if (!strongPasswordPattern.test(newPassword))
        return next(new AppError(
        "Password must be at least 8 characters long and include uppercase, lowercase, number, and symbol.",
        400)
    );

    user.password = newPassword; 
    user.passwordChangedAt = Date.now();
    await user.save();
  
    const token = generateToken(user);
  res.status(200).json({message: "Password updated successfully", token });
});



const protectedRoutes = catchError(async (req, res, next) => {
    let authHeader = req.headers.authorization || req.headers.token;
    if (!authHeader)  
        return next(new AppError("Unauthorized access", 401));
    const token = authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : authHeader;
    if (!token) 
        return next(new AppError('You are not logged in! Please log in to get access.', 401));
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    let user = await User.findById(decoded.id);
    if (!user) return next(new AppError('The user belonging to this token does no longer exist.', 401));

    if (user.passwordChangedAt) {
        let changedAfter = parseInt(user.passwordChangedAt.getTime() / 1000, 10);
        if (changedAfter > decoded.iat) return next(new AppError('User recently changed password! Please log in again.', 401));
    }   
    req.user = user;
    next();
});

const allowedTo = (...roles) => catchError(async (req, res, next) => {
    if (!roles.includes(req.user.role)) 
        return next(new AppError('You are not allowed to access this route', 403));
    next();
});




export {
    signup,
    confirmEmail,
    signin,
    changePassword,
    protectedRoutes,
    allowedTo
};