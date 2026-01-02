import { Router } from "express";
import { addUser, createUserByAdmin, deleteUser, getUser, getUsers, updateUserByAdmin } from "./user.controller.js";
import { checkEmail } from "../../middleware/checkEmail.js";
import { validate } from "../../middleware/validate.js";
import { addUserValidation, createUserByAdminValidation, idParamValidation, updateUserByAdminValidation } from "./user.validation.js";
import { allowedTo, protectedRoutes } from "../auth/auth.controller.js";


const userRouter = Router();

userRouter.post('/', validate(addUserValidation), checkEmail, addUser)

userRouter.use(protectedRoutes, allowedTo('admin'));

userRouter.get('/', getUsers);

userRouter.use("/:id", validate(idParamValidation, "params"));
userRouter.route('/:id')
    .get(getUser)
    .patch(validate(updateUserByAdminValidation), updateUserByAdmin)
    .delete(deleteUser);

userRouter.post('/admin', validate(createUserByAdminValidation), checkEmail, createUserByAdmin);

export default userRouter;