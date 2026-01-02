import { Router } from "express";
import { addCategory, deleteCategory, getCategories, getCategory, updateCategory } from "./category.controller.js";
import { uploadSingleFile } from "../../fileUpload/fileUpload.js";
import subCategoryRouter from "../subcategory/subcategory.routes.js";
import { allowedTo, protectedRoutes } from "../auth/auth.controller.js";
import { validate } from "../../middleware/validate.js";
import { addCategoryValidation, updateCategoryValidation } from "./category.validation.js";
import { idParamValidation } from "../user/user.validation.js";



const categoryRouter = Router();

categoryRouter.use('/:categoryId/subcategories', subCategoryRouter )

categoryRouter
    .route('/')
    .post(protectedRoutes, allowedTo("admin", "manager"), uploadSingleFile('image', 'categories'), validate(addCategoryValidation), addCategory)
    .get(getCategories);

categoryRouter.use("/:id", validate(idParamValidation, "params"));
categoryRouter
    .route('/:id')
    .get(getCategory)
    .patch(protectedRoutes, allowedTo("admin", "manager"), uploadSingleFile('image', 'categories'), validate(updateCategoryValidation), updateCategory)
    .delete(protectedRoutes, allowedTo("admin", "manager"), deleteCategory)


export default categoryRouter;

