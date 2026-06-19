import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import User from "../models/User.js";
import ProjectMember from "../models/ProjectMember.js";

import ProjectInvite from "../models/ProjectInvite.js";

const generateToken = (userId) => {
    return jwt.sign(
        {
            id: userId,
        },
        process.env.JWT_SECRET,
        {
            expiresIn: "30d",
        }
    );
};

/* ====================================================== */
/* SIGNUP */
/* ====================================================== */

export const signup = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        console.log(name, email, password);

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required",
            });
        }

        const existingUser = await User.findOne({
            email: email.toLowerCase(),
        });

        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "Email already exists",
            });
        }

        const hashedPassword = await bcrypt.hash(
            password,
            10
        );

        const user = await User.create({
            name,
            email: email.toLowerCase(),
            password: hashedPassword,
        });

        const invites = await ProjectInvite.find({
            email: user.email,
            accepted: false,
        });

        for (const invite of invites) {
            const exists =
                await ProjectMember.findOne({
                    projectId: invite.projectId,
                    userId: user._id,
                });

            if (!exists) {
                await ProjectMember.create({
                    projectId: invite.projectId,
                    userId: user._id,
                    role: invite.role,
                });
            }

            invite.accepted = true;
            await invite.save();
        }

        const token = generateToken(user._id);

        res.status(201).json({
            success: true,
            token,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                color: user.color,
            },
        });
    } catch (error) {
        console.log(error);

        res.status(500).json({
            success: false,
            message: "Server error",
        });
    }
};

/* ====================================================== */
/* LOGIN */
/* ====================================================== */

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        console.log("Body:", req.body);

        const user = await User.findOne({
            email: email.toLowerCase(),
        });

        console.log("DB User:", user);

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid credentials",
            });
        }

        console.log("Entered Password:", password);
        console.log("DB Password:", user.password);

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        console.log("Password Match:", isMatch);

        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: "Invalid credentials",
            });
        }

        const invites = await ProjectInvite.find({
            email: user.email,
            accepted: false,
        });

        for (const invite of invites) {
            const exists =
                await ProjectMember.findOne({
                    projectId: invite.projectId,
                    userId: user._id,
                });

            if (!exists) {
                await ProjectMember.create({
                    projectId: invite.projectId,
                    userId: user._id,
                    role: invite.role,
                });
            }

            invite.accepted = true;
            await invite.save();
        }

        const token = generateToken(user._id);

        res.json({
            success: true,
            token,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                color: user.color,
            },
        });
    } catch (error) {
        console.log(error);

        res.status(500).json({
            success: false,
            message: "Server error",
        });
    }
};

/* ====================================================== */
/* GET CURRENT USER */
/* ====================================================== */

export const getMe = async (req, res) => {
    try {
        res.json({
            success: true,
            user: req.user,
        });
    } catch (error) {
        console.log(error);

        res.status(500).json({
            success: false,
            message: "Server error",
        });
    }
};

/* ====================================================== */
/* UPDATE PROFILE */
/* ====================================================== */

export const updateProfile = async (req, res) => {
    try {
        const { name, email, color } = req.body;

        const user = await User.findByIdAndUpdate(
            req.user._id,
            {
                name,
                email,
                color,
            },
            {
                new: true,
            }
        ).select("-password");

        res.json({
            success: true,
            user,
        });
    } catch (error) {
        console.log(error);

        res.status(500).json({
            success: false,
            message: "Server error",
        });
    }
};

/* ====================================================== */
/* CHANGE PASSWORD */
/* ====================================================== */

export const changePassword = async (req, res) => {
    try {
        const {
            currentPassword,
            newPassword,
        } = req.body;

        const user = await User.findById(
            req.user._id
        );

        const isMatch = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message:
                    "Current password is incorrect",
            });
        }

        const hashedPassword = await bcrypt.hash(
            newPassword,
            10
        );

        user.password = hashedPassword;

        await user.save();

        res.json({
            success: true,
            message: "Password updated",
        });
    } catch (error) {
        console.log(error);

        res.status(500).json({
            success: false,
            message: "Server error",
        });
    }
};

/* ====================================================== */
/* DELETE ACCOUNT */
/* ====================================================== */

export const deleteAccount = async (req, res) => {
    try {
        await ProjectMember.deleteMany({
            userId: req.user._id,
        });

        await User.findByIdAndDelete(
            req.user._id
        );

        res.json({
            success: true,
            message: "Account deleted",
        });
    } catch (error) {
        console.log(error);

        res.status(500).json({
            success: false,
            message: "Server error",
        });
    }
};