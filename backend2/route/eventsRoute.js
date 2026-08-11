import express from 'express'
import { createEvent, getEvents, resendEventOtp, sendEventOtp, verifyEventOtp } from '../controllers/eventRoute.js';

const router = express.Router()

router.post('/sendEventOtp',sendEventOtp);
router.post('/resendEventOtp',resendEventOtp);
router.post('/verifyEventOtp',verifyEventOtp);
router.post('/createEvent',createEvent);
router.get('/getEvents',getEvents);

export default router