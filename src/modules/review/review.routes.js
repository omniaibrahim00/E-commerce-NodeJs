import { Router } from "express";
import { addReview, deleteReview, getProductReviews, getReview, getReviews, updateReview } from "./review.controller.js";
import { allowedTo, protectedRoutes } from "../auth/auth.controller.js";
import { validate } from "../../middleware/validate.js";
import { addReviewValidation, updateReviewValidation } from "./review.validation.js";
import { idParamValidation } from "../user/user.validation.js";

const reviewRouter = Router();

reviewRouter.use('/:id', validate(idParamValidation, "params"))

reviewRouter.route('/')
    .post(protectedRoutes, allowedTo("user", "admin"), validate(addReviewValidation), addReview)
    .get(getReviews);



reviewRouter.route('/:id')
    .get(getReview)
    .patch(protectedRoutes, allowedTo("user", "admin"), validate(updateReviewValidation), updateReview)
    .delete(protectedRoutes, allowedTo("user", "admin"), deleteReview);









export default reviewRouter;