import Project from "../models/Project.js";
import ProjectMember from "../models/ProjectMember.js";
import Column from "../models/Column.js";
import Card from "../models/Card.js";

/* ================================================= */
/* CREATE PROJECT */
/* ================================================= */

export const createProject = async (req, res) => {
    try {
        const { name, desc } = req.body;

        if (!name) {
            return res.status(400).json({
                success: false,
                message: "Project name is required",
            });
        }

        const project = await Project.create({
            name,
            desc: desc || "",
            ownerId: req.user._id,
        });

        await ProjectMember.create({
            projectId: project._id,
            userId: req.user._id,
            role: "Owner",
        });

        const defaultColumns = [
            { title: "To Do", order: 0 },
            { title: "In Progress", order: 1 },
            { title: "Review", order: 2 },
            { title: "Done", order: 3 },
        ];

        for (const col of defaultColumns) {
            await Column.create({
                projectId: project._id,
                title: col.title,
                order: col.order,
            });
        }

        // res.status(201).json({
        //     success: true,
        //     project,
        // });
        const members = await ProjectMember.find({
            projectId: project._id,
        }).populate("userId", "name email color");

        const columns = await Column.find({
            projectId: project._id,
        }).sort({ order: 1 });

        res.status(201).json({
            success: true,
            project: {
                ...project.toObject(),
                id: project._id,
                members: members.map((m) => ({
                    id: m._id,
                    userId: m.userId._id,
                    role: m.role,
                    user: m.userId,
                })),
                columns: columns.map((c) => ({
                    ...c.toObject(),
                    id: c._id,
                    cards: [],
                })),
            },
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
/* GET MY PROJECTS */
/* ================================================= */

export const getProjects = async (req, res) => {
    try {
        const memberships = await ProjectMember.find({
            userId: req.user._id,
        });

        const projectIds = memberships.map(
            (m) => m.projectId
        );

        const projects = await Project.find({
            _id: { $in: projectIds },
        }).sort({ createdAt: -1 });

        const fullProjects = await Promise.all(
            projects.map(async (project) => {
                // members
                const members =
                    await ProjectMember.find({
                        projectId: project._id,
                    }).populate(
                        "userId",
                        "name email color"
                    );

                // columns
                const columns = await Column.find({
                    projectId: project._id,
                }).sort({ order: 1 });

                // add cards to each column
                const columnsWithCards =
                    await Promise.all(
                        columns.map(async (column) => {
                            const cards =
                                await Card.find({
                                    projectId:
                                        project._id,
                                    columnId:
                                        column._id,
                                });

                            return {
                                ...column.toObject(),
                                id: column._id,
                                cards: cards.map(
                                    (card) => ({
                                        ...card.toObject(),
                                        id: card._id,
                                    })
                                ),
                            };
                        })
                    );

                return {
                    ...project.toObject(),

                    id: project._id,

                    members: members.map(
                        (member) => ({
                            id: member._id,
                            userId:
                                member.userId?._id ||
                                member.userId,
                            role: member.role,

                            user: member.userId,
                        })
                    ),

                    columns: columnsWithCards,
                };
            })
        );

        res.json({
            success: true,
            projects: fullProjects,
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
/* GET SINGLE PROJECT */
/* ================================================= */

export const getProject = async (req, res) => {
    try {
        const project = await Project.findById(
            req.params.id
        );

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found",
            });
        }

        const member =
            await ProjectMember.findOne({
                projectId: project._id,
                userId: req.user._id,
            });

        if (!member) {
            return res.status(403).json({
                success: false,
                message: "Access denied",
            });
        }

        const columns = await Column.find({
            projectId: project._id,
        }).sort({ order: 1 });

        const cards = await Card.find({
            projectId: project._id,
        });

        const members =
            await ProjectMember.find({
                projectId: project._id,
            }).populate(
                "userId",
                "name email color"
            );

        res.json({
            success: true,
            project,
            columns,
            cards,
            members,
            myRole: member.role,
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
/* UPDATE PROJECT */
/* ================================================= */

export const updateProject = async (
    req,
    res
) => {
    try {
        const { name, desc } = req.body;

        const member =
            await ProjectMember.findOne({
                projectId: req.params.id,
                userId: req.user._id,
            });

        if (
            !member ||
            member.role !== "Owner"
        ) {
            return res.status(403).json({
                success: false,
                message:
                    "Only owner can update project",
            });
        }

        const project =
            await Project.findByIdAndUpdate(
                req.params.id,
                {
                    name,
                    desc,
                },
                {
                    new: true,
                }
            );

        res.json({
            success: true,
            project,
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
/* DELETE PROJECT */
/* ================================================= */

export const deleteProject = async (
    req,
    res
) => {
    try {
        const member =
            await ProjectMember.findOne({
                projectId: req.params.id,
                userId: req.user._id,
            });

        if (
            !member ||
            member.role !== "Owner"
        ) {
            return res.status(403).json({
                success: false,
                message:
                    "Only owner can delete project",
            });
        }

        await Card.deleteMany({
            projectId: req.params.id,
        });

        await Column.deleteMany({
            projectId: req.params.id,
        });

        await ProjectMember.deleteMany({
            projectId: req.params.id,
        });

        await Project.findByIdAndDelete(
            req.params.id
        );

        res.json({
            success: true,
            message:
                "Project deleted successfully",
        });
    } catch (error) {
        console.log(error);

        res.status(500).json({
            success: false,
            message: "Server Error",
        });
    }
};