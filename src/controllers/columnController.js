import Project from "../models/Project.js";
import ProjectMember from "../models/ProjectMember.js";
import Column from "../models/Column.js";
import Card from "../models/Card.js";

/* ================================================= */
/* CHECK ACCESS */
/* ================================================= */

const hasAccess = async (projectId, userId) => {
    return await ProjectMember.findOne({
        projectId,
        userId,
    });
};

const canEdit = async (projectId, userId) => {
    const member = await ProjectMember.findOne({
        projectId,
        userId,
    });

    if (!member) return false;

    return (
        member.role === "Owner" ||
        member.role === "Editor"
    );
};

/* ================================================= */
/* GET COLUMNS */
/* ================================================= */

export const getColumns = async (req, res) => {
    try {
        const { projectId } = req.params;

        const member = await hasAccess(
            projectId,
            req.user._id
        );

        if (!member) {
            return res.status(403).json({
                success: false,
                message: "Access denied",
            });
        }

        const columns = await Column.find({
            projectId,
        }).sort({ order: 1 });

        res.json({
            success: true,
            columns,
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
/* CREATE COLUMN */
/* ================================================= */

export const createColumn = async (
    req,
    res
) => {
    try {
        const { projectId } = req.params;
        const { title } = req.body;

        const allowed = await canEdit(
            projectId,
            req.user._id
        );

        if (!title?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Column title is required",
            });
        }
        if (!allowed) {
            return res.status(403).json({
                success: false,
                message:
                    "You don't have permission",
            });
        }

        const count = await Column.countDocuments({
            projectId,
        });

        const column = await Column.create({
            projectId,
            title: title.trim(),
            order: count,
        });

        res.status(201).json({
            success: true,
            column,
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
/* UPDATE COLUMN */
/* ================================================= */

export const updateColumn = async (
    req,
    res
) => {
    try {
        const { columnId } = req.params;
        const { title } = req.body;

        const column =
            await Column.findById(columnId);

        if (!column) {
            return res.status(404).json({
                success: false,
                message: "Column not found",
            });
        }

        const allowed = await canEdit(
            column.projectId,
            req.user._id
        );

        if (!allowed) {
            return res.status(403).json({
                success: false,
                message:
                    "You don't have permission",
            });
        }

        // column.title = title;
        if (!title?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Column title is required",
            });
        }

        column.title = title.trim();

        await column.save();

        res.json({
            success: true,
            column,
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
/* DELETE COLUMN */
/* ================================================= */

export const deleteColumn = async (
    req,
    res
) => {
    try {
        const { columnId } = req.params;

        const column =
            await Column.findById(columnId);

        if (!column) {
            return res.status(404).json({
                success: false,
                message: "Column not found",
            });
        }

        const allowed = await canEdit(
            column.projectId,
            req.user._id
        );

        if (!allowed) {
            return res.status(403).json({
                success: false,
                message:
                    "You don't have permission",
            });
        }

        // await Column.findByIdAndDelete(
        //     columnId
        // );

        await Card.deleteMany({
            columnId,
        });

        await Column.findByIdAndDelete(
            columnId
        );

        res.json({
            success: true,
            message:
                "Column deleted successfully",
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
/* REORDER COLUMNS */
/* ================================================= */

export const reorderColumns = async (
    req,
    res
) => {
    try {
        const { projectId } = req.params;
        const { columns } = req.body;

        /*
        columns = [
            {
                _id: "...",
                order: 0
            },
            {
                _id: "...",
                order: 1
            }
        ]
        */

        const allowed = await canEdit(
            projectId,
            req.user._id
        );

        if (!allowed) {
            return res.status(403).json({
                success: false,
                message:
                    "You don't have permission",
            });
        }

        for (const item of columns) {
            await Column.findOneAndUpdate(
                {
                    _id: item._id,
                    projectId,
                },
                {
                    order: item.order,
                }
            );
        }

        res.json({
            success: true,
            message:
                "Columns reordered successfully",
        });
    } catch (error) {
        console.log(error);

        res.status(500).json({
            success: false,
            message: "Server Error",
        });
    }
};