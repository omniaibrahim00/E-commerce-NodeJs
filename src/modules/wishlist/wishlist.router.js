import { Router } from "express";
import { addToWishlist, getWishlist, removeFromWishlist } from "./wishlist.controller.js";
import { allowedTo, protectedRoutes } from "../auth/auth.controller.js";
import { validate } from "../../middleware/validate.js";
import { productIdValidation } from "./wishlist.validation.js";


const wishlistRouter = Router();

wishlistRouter
    .get('/', protectedRoutes, getWishlist)
    .post('/add/:productId', protectedRoutes, allowedTo("user"), validate(productIdValidation), addToWishlist)
    .delete('/remove/:productId', protectedRoutes, allowedTo("user", "admin"), validate(productIdValidation), removeFromWishlist)
 





export default wishlistRouter;