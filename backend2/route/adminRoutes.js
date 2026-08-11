import express from "express";
import { registerAdmin, loginAdmin, updateEventStatus, updatePerformerStatus, sendOtp, resendOtp } from "../controllers/admin.js";

const router = express.Router();

router.post("/register", registerAdmin);
router.post("/login", loginAdmin);
router.patch("/eventStatus/:id", updateEventStatus);
router.patch("/performerStatus/:id", updatePerformerStatus);
router.post("/sendOtp", sendOtp);
router.post("/resendOtp", resendOtp);

export default router;