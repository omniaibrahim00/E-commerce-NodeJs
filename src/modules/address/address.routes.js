import { Router } from "express";
import { addAddress, deleteAddress, getAddresses, setDefaultAddress, updateAddress } from "./address.controller.js";
import { protectedRoutes } from "../auth/auth.controller.js";
import { validate } from "../../middleware/validate.js";
import { addAddressValidation, addressIdValidation, updateAddressValidation } from "./address.validation.js";


const addressRouter = Router();

addressRouter.use(protectedRoutes);

addressRouter.route('/')
    .get(getAddresses)
    .post(validate(addAddressValidation), addAddress);

addressRouter.route('/:addressId')
    .patch(validate(addressIdValidation, "params"), validate(updateAddressValidation), updateAddress)
    .delete(validate(addressIdValidation, "params"), deleteAddress);

addressRouter.patch("/:addressId/default", validate(addressIdValidation, "params"), setDefaultAddress);


export default addressRouter;