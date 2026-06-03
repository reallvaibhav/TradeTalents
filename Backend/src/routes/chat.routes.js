import express from "express";
import { accessChat, createChat, getChats } from "../controllers/chat.controllers.js";
import { verifyJWT_username } from "../middlewares/verifyJWT.middleware.js";

const router = express.Router();

router.post("/access", verifyJWT_username, accessChat);
router.post("/", verifyJWT_username, createChat);
router.get("/", verifyJWT_username, getChats);

export default router;
