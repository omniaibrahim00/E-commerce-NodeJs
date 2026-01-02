import { Router } from "express";
import { createStripeSession } from "./payment.controller.js";
import { allowedTo, protectedRoutes } from "../auth/auth.controller.js";
import { validate } from "../../middleware/validate.js";
import { stripeSessionValidation } from "./payment.validation.js";



const paymentRouter = Router();

paymentRouter.post("/stripe/:orderId", protectedRoutes, allowedTo("user"), 
   validate(stripeSessionValidation, "params"), createStripeSession);



export default paymentRouter;


