import { Router } from "express";
import { createCoupon, deleteCoupon, getCoupon, getCoupons, updateCoupon } from "./coupon.controller.js";
import { allowedTo, protectedRoutes } from "../auth/auth.controller.js";
import { validate } from "../../middleware/validate.js";
import { couponIdValidation, createCouponValidation, updateCouponValidation } from "./coupon.validation.js";



const couponRouter = Router();

couponRouter.use(protectedRoutes, allowedTo("admin", "manager"));

couponRouter.route('/')
    .post(validate(createCouponValidation), createCoupon)
    .get(getCoupons);

couponRouter.route('/:id', validate(couponIdValidation, 'params'))
    .get(getCoupon)
    .patch(validate(updateCouponValidation), updateCoupon)
    .delete(deleteCoupon);


export default couponRouter;