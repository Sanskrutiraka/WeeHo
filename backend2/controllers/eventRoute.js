import express from "express";
import Event from "../models/event.js";
import { sendMail } from "../utils/sendMail.js";

const router = express.Router();

// ==========================================
// EVENT OTP STORE
// ==========================================

const eventOtpStore = new Map();


// ==========================================
// SEND EVENT OTP
// ==========================================

export const sendEventOtp = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required."
            });
        }

        // Check if event already exists with this email
        const existingEvent = await Event.findOne({ email });

        if (existingEvent) {
            return res.status(400).json({
                success: false,
                message: "An event with this email already exists."
            });
        }

        // Generate 6 digit OTP
        const otp = Math.floor(
            100000 + Math.random() * 900000
        ).toString();

        eventOtpStore.set(email, {
            otp,
            expires: Date.now() + 5 * 60 * 1000,
            resendAfter: Date.now() + 60 * 1000
        });

        await sendMail(email, otp);

        return res.status(200).json({
            success: true,
            message: "OTP sent successfully."
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// VERIFY EVENT OTP
// ==========================================

export const verifyEventOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                success: false,
                message: "Email and OTP are required."
            });
        }

        const data = eventOtpStore.get(email);

        if (!data) {
            return res.status(400).json({
                success: false,
                message: "OTP not found. Please request OTP first."
            });
        }

        // Check expiry
        if (Date.now() > data.expires) {
            eventOtpStore.delete(email);

            return res.status(400).json({
                success: false,
                message: "OTP expired."
            });
        }

        // Check OTP
        if (data.otp !== otp) {
            return res.status(400).json({
                success: false,
                message: "Invalid OTP."
            });
        }

        // OTP verified
        eventOtpStore.delete(email);

        return res.status(200).json({
            success: true,
            message: "OTP verified successfully."
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// RESEND EVENT OTP
// ==========================================

export const resendEventOtp = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required."
            });
        }

        const data = eventOtpStore.get(email);

        if (!data) {
            return res.status(400).json({
                success: false,
                message: "Please request OTP first."
            });
        }

        const now = Date.now();

        // 60 second cooldown
        if (now < data.resendAfter) {
            const secondsLeft = Math.ceil(
                (data.resendAfter - now) / 1000
            );

            return res.status(429).json({
                success: false,
                message: `Please wait ${secondsLeft} seconds before requesting another OTP.`
            });
        }

        // Generate new OTP
        const otp = Math.floor(
            100000 + Math.random() * 900000
        ).toString();

        eventOtpStore.set(email, {
            otp,
            expires: now + 5 * 60 * 1000,
            resendAfter: now + 60 * 1000
        });

        await sendMail(email, otp);

        return res.status(200).json({
            success: true,
            message: "OTP resent successfully."
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// CREATE EVENT
// ==========================================

export const createEvent = async (req, res) => {
    try {
        const {
            organization,
            email,
            activityType,
            targetAudience,
            eventType,
            date
        } = req.body;

        // Validation
        if (
            !organization ||
            !email ||
            !activityType ||
            !targetAudience ||
            !eventType ||
            !date
        ) {
            return res.status(400).json({
                success: false,
                message: "Please fill all fields."
            });
        }

        // Check if event already exists
        const existingEvent = await Event.findOne({ email });

        if (existingEvent) {
            return res.status(400).json({
                success: false,
                message: "An event with this email already exists."
            });
        }

        // Create event
        const event = new Event({
            organization,
            email,
            activityType,
            targetAudience,
            eventType,
            date,
            status: "PENDING"
        });

        await event.save();

        return res.status(201).json({
            success: true,
            message: "Event created successfully.",
            event
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// GET EVENTS
// ==========================================

export const getEvents = async (req, res) => {
    try {
        const {
            status = "ALL",
            search = "",
            sort = "NEWEST",
            page = 1,
            limit = 10
        } = req.query;

        const filter = {};

        // Status filter
        if (status !== "ALL") {
            filter.status = status;
        }

        // Search organization/email
        if (search.trim() !== "") {
            filter.$or = [
                {
                    organization: {
                        $regex: search,
                        $options: "i"
                    }
                },
                {
                    email: {
                        $regex: search,
                        $options: "i"
                    }
                },
                {
                    activityType: {
                        $regex: search,
                        $options: "i"
                    }
                },
                {
                    targetAudience: {
                        $regex: search,
                        $options: "i"
                    }
                },
                {
                    eventType: {
                        $regex: search,
                        $options: "i"
                    }
                }
            ];
        }

        const currentPage = parseInt(page);
        const pageLimit = parseInt(limit);

        const skip = (currentPage - 1) * pageLimit;

        // Sorting
        let sortOption = {};

        if (sort === "NEWEST") {
            sortOption = { createdAt: -1 };
        } else if (sort === "OLDEST") {
            sortOption = { createdAt: 1 };
        } else if (sort === "AZ") {
            sortOption = { organization: 1 };
        }

        // Count
        const totalEvents = await Event.countDocuments(filter);

        // Get events
        const events = await Event.find(filter)
            .sort(sortOption)
            .skip(skip)
            .limit(pageLimit);

        return res.status(200).json({
            success: true,
            currentPage,
            totalPages: Math.ceil(totalEvents / pageLimit),
            totalEvents,
            hasNextPage: currentPage * pageLimit < totalEvents,
            hasPrevPage: currentPage > 1,
            events
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
};


// ==========================================
// ROUTES
// ==========================================

router.post("/send-otp", sendEventOtp);
router.post("/verify-otp", verifyEventOtp);
router.post("/resend-otp", resendEventOtp);

router.post("/event", createEvent);

router.get("/getEvents", getEvents);

export default router;
