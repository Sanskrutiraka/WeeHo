import { getPerformers, resendPerformerOtp, sendPerformerOtp, verifyPerformerOtp,createPerformers } from "../controllers/performer.js";
import express from 'express'

const router = express.Router()

router.post("/send-otp", sendPerformerOtp);
router.post("/verify-otp", verifyPerformerOtp);
router.post("/resend-otp", resendPerformerOtp);
router.get("/getPerformers", getPerformers);
router.post("/createPerformers", createPerformers);

export default router