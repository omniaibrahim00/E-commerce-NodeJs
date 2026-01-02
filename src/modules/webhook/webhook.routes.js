import { Router } from "express"
import express from "express"
import { stripeWebhook } from "./webhook.handlers.js";


const webhookRouter = Router();


webhookRouter.post("/stripe", express.raw({ type: "application/json"}), stripeWebhook);



export default webhookRouter;