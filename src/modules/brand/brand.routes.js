import { Router } from "express";
import { addBrand, deleteBrand, getBrand, getBrands, updateBrand } from "./brand.controller.js";
import { uploadSingleFile } from "../../fileUpload/fileUpload.js";
import { allowedTo, protectedRoutes } from "../auth/auth.controller.js";
import { validate } from "../../middleware/validate.js";
import { addBrandValidation, updateBrandValidation } from "./brand.validation.js";
import { idParamValidation } from "../user/user.validation.js";



const brandRouter = Router();

brandRouter.route('/')
    .post(protectedRoutes, allowedTo("admin", "manager"), uploadSingleFile('logo', 'brands'), validate(addBrandValidation), addBrand)
    .get(getBrands);

brandRouter.use("/:id", validate(idParamValidation, "params"));
brandRouter.route('/:id')
    .get(uploadSingleFile('logo', 'brands'), getBrand)
    .patch(protectedRoutes, allowedTo("admin", "manager"), uploadSingleFile('logo', 'brands'), validate(updateBrandValidation), updateBrand)
    .delete(protectedRoutes, allowedTo("admin", "manager"), deleteBrand);

export default brandRouter;
