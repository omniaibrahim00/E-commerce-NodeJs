import { Router } from "express";
import { addItemToCart, applyCoupon, clearUserCart, getLoggedUserCart, removeItemFromCart, updateQuantity,  } from "./cart.controller.js";
import { allowedTo, protectedRoutes } from "../auth/auth.controller.js";
import { validate } from "../../middleware/validate.js";
import { addProductValidation, couponCodeValidation, itemIdValidation, updateQuantityValidation } from "./cart.validation.js";




const cartRouter = Router();

cartRouter.use(protectedRoutes, allowedTo("user"));

cartRouter.post('/apply-coupon', validate(couponCodeValidation), applyCoupon)

cartRouter.route('/')
    .get(getLoggedUserCart)
    .delete(clearUserCart)

cartRouter.post("/:productId", validate(addProductValidation, "params"), addItemToCart);
cartRouter.patch("/item/:itemId", validate(itemIdValidation, "params"), validate(updateQuantityValidation), updateQuantity)
cartRouter.delete("/item/:itemId", validate(itemIdValidation, "params"), removeItemFromCart)





export default cartRouter;