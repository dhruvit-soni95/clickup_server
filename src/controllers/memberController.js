import User from "../models/User.js";
import Project from "../models/Project.js";
import ProjectMember from "../models/ProjectMember.js";
import ProjectInvite from "../models/ProjectInvite.js";

import { sendInviteEmail }
    from "../mailService.js";


/* ================================================= */
/* INVITE MEMBER */
/* ================================================= */

export const inviteMember = async (
    req,
    res
) => {
    try {
        const { projectId } = req.params;
        const { email, role } = req.body;

        const currentMember =
            await ProjectMember.findOne({
                projectId,
                userId: req.user._id,
            });

        if (
            !currentMember ||
            currentMember.role !== "Owner"
        ) {
            return res.status(403).json({
                success: false,
                message:
                    "Only owner can invite members",
            });
        }

        const normalizedEmail =
            email
                .trim()
                .toLowerCase();

        const existingInvite =
            await ProjectInvite.findOne({
                projectId,
                email: normalizedEmail,
                accepted: false,
            });

        if (existingInvite) {
            return res.status(400).json({
                success: false,
                message:
                    "Invitation already sent",
            });
        }

        const existingUser =
            await User.findOne({
                email: normalizedEmail,
            });

        if (existingUser) {
            const memberExists =
                await ProjectMember.findOne({
                    projectId,
                    userId:
                        existingUser._id,
                });

            if (memberExists) {
                return res.status(400).json({
                    success: false,
                    message:
                        "User is already a member",
                });
            }
        }

        // const invite =
        //   await ProjectInvite.create({
        //     projectId,
        //     email:
        //       normalizedEmail,
        //     role:
        //       role || "Viewer",
        //     invitedBy:
        //       req.user._id,
        //   });

        const invite =
            await ProjectInvite.create({
                projectId,
                email:
                    normalizedEmail,
                role:
                    role || "Viewer",
                invitedBy:
                    req.user._id,
            });

        const project =
            await Project.findById(
                projectId
            );

        await sendInviteEmail({
            email:
                normalizedEmail,
            projectName:
                project.name,
            inviteLink:
                `${process.env.FRONTEND_URL}`,
            });
            // `${process.env.FRONTEND_URL}/signup?email=${encodeURIComponent(normalizedEmail)}`,

        console.log("Email Sent")

        // TODO:
        // send invitation email here

        return res.status(201).json({
            success: true,
            message:
                "Invitation sent successfully",
            invite,
        });
    } catch (error) {
        console.log(error);

        res.status(500).json({
            success: false,
            message: "Server Error",
        });
    }
};


/* ================================================= */
/* GET PROJECT MEMBERS */
/* ================================================= */

export const getMembers = async (req, res) => {
    try {
        const { projectId } = req.params;

        const member = await ProjectMember.findOne({
            projectId,
            userId: req.user._id,
        });

        if (!member) {
            return res.status(403).json({
                success: false,
                message: "Access denied",
            });
        }

        const members = await ProjectMember.find({
            projectId,
        }).populate(
            "userId",
            "name email color"
        );

        res.json({
            success: true,
            members,
        });
    } catch (error) {
        console.log(error);

        res.status(500).json({
            success: false,
            message: "Server Error",
        });
    }
};

/* ================================================= */
/* INVITE MEMBER */
/* ================================================= */

// export const inviteMember = async (req, res) => {
//     try {
//         const { projectId } = req.params;
//         const { email, role } = req.body;

//         const currentMember =
//             await ProjectMember.findOne({
//                 projectId,
//                 userId: req.user._id,
//             });

//         if (
//             !currentMember ||
//             currentMember.role !== "Owner"
//         ) {
//             return res.status(403).json({
//                 success: false,
//                 message:
//                     "Only owner can invite members",
//             });
//         }
//         console.log("Invite email:", email);
//         let user = await User.findOne({
//             email: email.toLowerCase(),
//         });

//         if (!user) {
//             return res.status(404).json({
//                 success: false,
//                 message: "User not found",
//             });
//         }

//         const exists =
//             await ProjectMember.findOne({
//                 projectId,
//                 userId: user._id,
//             });

//         if (exists) {
//             return res.status(400).json({
//                 success: false,
//                 message:
//                     "User is already a member",
//             });
//         }

//         await ProjectMember.create({
//             projectId,
//             userId: user._id,
//             role: role || "Viewer",
//         });

//         const members =
//             await ProjectMember.find({
//                 projectId,
//             });

//         res.status(201).json({
//             success: true,
//             members,
//         });
//     } catch (error) {
//         console.log(error);

//         res.status(500).json({
//             success: false,
//             message: "Server Error",
//         });
//     }
// };

/* ================================================= */
/* UPDATE MEMBER ROLE */
/* ================================================= */

export const updateMemberRole = async (
    req,
    res
) => {
    try {
        const { projectId, memberId } =
            req.params;

        const { role } = req.body;

        // Verify current user is owner
        const owner =
            await ProjectMember.findOne({
                projectId,
                userId: req.user._id,
            });

        if (
            !owner ||
            owner.role !== "Owner"
        ) {
            return res.status(403).json({
                success: false,
                message:
                    "Only owner can change roles",
            });
        }

        // memberId from frontend is actually userId
        const member =
            await ProjectMember.findOne({
                projectId,
                userId: memberId,
            });

        if (!member) {
            return res.status(404).json({
                success: false,
                message: "Member not found",
            });
        }

        // Prevent changing owner role
        if (member.role === "Owner") {
            return res.status(400).json({
                success: false,
                message:
                    "Owner role cannot be changed",
            });
        }

        member.role = role;
        await member.save();

        // Return updated members list
        const members =
            await ProjectMember.find({
                projectId,
            }).populate(
                "userId",
                "name email color"
            );

        res.json({
            success: true,
            members,
        });
    } catch (error) {
        console.log(error);

        res.status(500).json({
            success: false,
            message: "Server Error",
        });
    }
};

/* ================================================= */
/* REMOVE MEMBER */
/* ================================================= */

export const removeMember = async (
    req,
    res
) => {
    try {
        const { projectId, memberId } =
            req.params;

        // Verify current user is owner
        const owner =
            await ProjectMember.findOne({
                projectId,
                userId: req.user._id,
            });

        if (
            !owner ||
            owner.role !== "Owner"
        ) {
            return res.status(403).json({
                success: false,
                message:
                    "Only owner can remove members",
            });
        }

        // memberId from frontend is actually userId
        const member =
            await ProjectMember.findOne({
                projectId,
                userId: memberId,
            });

        if (!member) {
            return res.status(404).json({
                success: false,
                message: "Member not found",
            });
        }

        // Prevent removing owner
        if (member.role === "Owner") {
            return res.status(400).json({
                success: false,
                message:
                    "Owner cannot be removed",
            });
        }

        // Delete membership
        await ProjectMember.deleteOne({
            projectId,
            userId: memberId,
        });

        // Return updated members list
        const members =
            await ProjectMember.find({
                projectId,
            }).populate(
                "userId",
                "name email color"
            );

        res.json({
            success: true,
            members,
            message:
                "Member removed successfully",
        });
    } catch (error) {
        console.log(error);

        res.status(500).json({
            success: false,
            message: "Server Error",
        });
    }
};