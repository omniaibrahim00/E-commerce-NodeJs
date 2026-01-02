import { Router } from "express";
import { allowedTo, protectedRoutes } from "../auth/auth.controller.js";
import { cancelOrder, confirmDelivery, createOrder, getAllOrders, getOrderById, getUserOrders, markCodAsPaid, updateOrderStatus } from "./order.controller.js";
import { validate } from "../../middleware/validate.js";
import { idParamValidation } from "../user/user.validation.js";
import { createOrderValidation, updateOrderStatusValidation } from "./order.validation.js";



const orderRouter = Router();

orderRouter.post("/", protectedRoutes, allowedTo("user"), validate(createOrderValidation), createOrder);
orderRouter.get("/my", protectedRoutes, allowedTo("user"), getUserOrders);
orderRouter.get("/:id", protectedRoutes, validate(idParamValidation, "params"), getOrderById);
orderRouter.post("/:id/cancel", protectedRoutes, allowedTo("user"), cancelOrder);

orderRouter.get("/", protectedRoutes, allowedTo("admin"), getAllOrders);
orderRouter.patch("/:id/status", protectedRoutes, allowedTo("admin"), validate(idParamValidation, "params"), 
   validate(updateOrderStatusValidation), updateOrderStatus);

orderRouter.patch("/:id/mark-paid", protectedRoutes, allowedTo("admin"), validate(idParamValidation, "params"), markCodAsPaid);
orderRouter.patch("/:id/confirm-delivery", protectedRoutes, allowedTo("admin"), validate(idParamValidation, "params"), confirmDelivery);





export default orderRouter;


