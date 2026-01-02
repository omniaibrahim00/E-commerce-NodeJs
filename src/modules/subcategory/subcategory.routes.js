import { Router } from "express";
import { addSubCategory, deleteSubCategory, getSubCategories, getSubCategory, updateSubCategory } from "./subcategory.controller.js";
import { allowedTo, protectedRoutes } from "../auth/auth.controller.js";
import { validate } from "../../middleware/validate.js";
import { idParamValidation } from "../user/user.validation.js";
import { addSubCategoryValidation, updateSubCategoryValidation } from "./subcategory.validation.js";
import { uploadSingleFile } from "../../fileUpload/fileUpload.js";


const subCategoryRouter = Router({ mergeParams: true });

subCategoryRouter
    .route('/')
    .post(protectedRoutes, allowedTo("admin", "manager"), uploadSingleFile("image", "subcategories"), validate(addSubCategoryValidation), addSubCategory)
    .get(getSubCategories);

subCategoryRouter.use('/:id', validate(idParamValidation, "params"));
subCategoryRouter
    .route('/:id')
    .get(getSubCategory)
    .patch(protectedRoutes, allowedTo("admin", "manager"), uploadSingleFile("image", "subcategories"), validate(updateSubCategoryValidation), updateSubCategory)
    .delete(protectedRoutes, allowedTo("admin", "manager"), deleteSubCategory)


export default subCategoryRouter;

