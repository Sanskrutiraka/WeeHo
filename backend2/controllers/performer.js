import express from 'express'
import Performer from '../models/performer.js';
import { sendMail } from "../utils/sendMail.js";

const router = express.Router()

const performerOtpStore = new Map();

export const sendPerformerOtp = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required."
            });
        }

        const existingPerformer = await Performer.findOne({ email });

        if (existingPerformer) {
            return res.status(400).json({
                success: false,
                message: "Performer already exists."
            });
        }

        const otp = Math.floor(
            100000 + Math.random() * 900000
        ).toString();

        performerOtpStore.set(email, {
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
        console.log(error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================
// VERIFY PERFORMER OTP
// ==========================

export const verifyPerformerOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                success: false,
                message: "Email and OTP are required."
            });
        }

        const data = performerOtpStore.get(email);

        if (!data) {
            return res.status(400).json({
                success: false,
                message: "OTP not found. Please request OTP first."
            });
        }

        if (Date.now() > data.expires) {
            performerOtpStore.delete(email);

            return res.status(400).json({
                success: false,
                message: "OTP expired."
            });
        }

        if (data.otp !== otp) {
            return res.status(400).json({
                success: false,
                message: "Invalid OTP."
            });
        }

        // OTP is correct
        performerOtpStore.delete(email);

        return res.status(200).json({
            success: true,
            message: "OTP verified successfully."
        });

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================
// RESEND PERFORMER OTP
// ==========================

export const resendPerformerOtp = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required."
            });
        }

        const data = performerOtpStore.get(email);

        if (!data) {
            return res.status(400).json({
                success: false,
                message: "Please request OTP first."
            });
        }

        const now = Date.now();

        if (now < data.resendAfter) {
            const secondsLeft = Math.ceil(
                (data.resendAfter - now) / 1000
            );

            return res.status(429).json({
                success: false,
                message: `Please wait ${secondsLeft} seconds before requesting another OTP.`
            });
        }

        const otp = Math.floor(
            100000 + Math.random() * 900000
        ).toString();

        performerOtpStore.set(email, {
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
        console.log(error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ==========================
// CREATE PERFORMER
// ==========================

export const createPerformers = async (req, res) => {
    try {
        const {
            name,
            email,
            talent,
            portfolioLink,
            bio
        } = req.body;

        // Check all required fields
        if (
            !name ||
            !email ||
            !talent ||
            !portfolioLink ||
            !bio
        ) {
            return res.status(400).json({
                success: false,
                message: "Fill all requirements"
            });
        }

        // Check if performer already exists
        const existingPerformer = await Performer.findOne({
            email
        });

        if (existingPerformer) {
            return res.status(400).json({
                success: false,
                message: "Performer already exists."
            });
        }

        // Create performer
        const performer = new Performer({
            name,
            email,
            talent,
            portfolioLink,
            bio,
            status: "PENDING"
        });

        // Save performer
        await performer.save();

        return res.status(201).json({
            success: true,
            message: "Performer application submitted successfully.",
            performer
        });

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
}


export const getPerformers =  async (req, res) => {
    try {
        const {
            status = "ALL",
            page = 1,
            limit = 10,
            search = "",
            sort = "NEWEST"
        } = req.query;

        const filter = {};

       

        if (status !== "ALL") {
            filter.status = status;
        }

    

        if (search.trim() !== "") {
            filter.$or = [
                {
                    name: {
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
                    performanceType: {
                        $regex: search,
                        $options: "i"
                    }
                },
                {
                    location: {
                        $regex: search,
                        $options: "i"
                    }
                }
            ];
        }

   

        const currentPage = parseInt(page);
        const pageLimit = parseInt(limit);

        const skip = (currentPage - 1) * pageLimit;

        

        let sortOption = {};

        if (sort === "NEWEST") {
            sortOption = { createdAt: -1 };
        }

        else if (sort === "OLDEST") {
            sortOption = { createdAt: 1 };
        }

        else if (sort === "AZ") {
            sortOption = { name: 1 };
        }

  

        const totalPerformer = await Performer.countDocuments(filter);

        const performers = await Performer.find(filter)
            .sort(sortOption)
            .skip(skip)
            .limit(pageLimit);


        res.status(200).json({
            success: true,
            currentPage,
            totalPages: Math.ceil(totalPerformer / pageLimit),
            totalPerformer,
            hasNextPage: currentPage * pageLimit < totalPerformer,
            hasPrevPage: currentPage > 1,
            performers
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
}

export default router;
