import { Router } from "express";
import { addProduct, deleteProduct, getProduct, getProducts, updateProduct } from "./product.controller.js";
import { uploadMixOfFiles } from "../../fileUpload/fileUpload.js";
import { allowedTo, protectedRoutes } from "../auth/auth.controller.js";
import { validate } from "../../middleware/validate.js";
import { addProductValidation, updateProductValidation } from "./product.validation.js";
import { idParamValidation } from "../user/user.validation.js";
import { getProductReviews } from "../review/review.controller.js";

const productRouter = Router();

productRouter.use("/:id", validate(idParamValidation, "params"));
productRouter.get("/:productId/reviews", getProductReviews);

productRouter.route("/")
    .post(protectedRoutes, allowedTo("admin", "manager"), uploadMixOfFiles([{ name: "imageCover", maxCount: 1 }, { name: "images", maxCount: 20 }], "products"),  validate(addProductValidation), addProduct)
    .get(getProducts);

productRouter.route("/:id")
    .get(getProduct)
    .patch(protectedRoutes, allowedTo("admin", "manager"), uploadMixOfFiles([{ name: "imageCover", maxCount: 1 }, { name: "images", maxCount: 20 },], "products"), validate(updateProductValidation), updateProduct)
    .delete(protectedRoutes, allowedTo("admin", "manager"), deleteProduct);

export default productRouter;