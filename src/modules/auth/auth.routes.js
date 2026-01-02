import { Router } from "express";
import { changePassword, confirmEmail, protectedRoutes, signin, signup } from "./auth.controller.js";
import { checkEmail } from "../../middleware/checkEmail.js";
import { changePasswordValidation, signinValidation, signupValidation } from "./auth.validation.js";
import { validate } from "../../middleware/validate.js";




const authRouter = Router();

authRouter.post('/signup', validate(signupValidation), checkEmail, signup)
authRouter.post('/signin', validate(signinValidation), signin);
authRouter.patch('/change-password', validate(changePasswordValidation), protectedRoutes ,changePassword);
authRouter.get('/confirm-email/:token', confirmEmail);



export default authRouter;