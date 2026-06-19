import Card from "../models/Card.js";
import Column from "../models/Column.js";
import ProjectMember from "../models/ProjectMember.js";

/* ================================================= */
/* ACCESS HELPERS */
/* ================================================= */

const getMember = async (projectId, userId) => {
    return await ProjectMember.findOne({
        projectId,
        userId,
    });
};

const canEdit = async (projectId, userId) => {
    const member = await getMember(
        projectId,
        userId
    );

    if (!member) return false;

    return (
        member.role === "Owner" ||
        member.role === "Editor"
    );
};

/* ================================================= */
/* GET CARDS */
/* ================================================= */

export const getCards = async (req, res) => {
    try {
        const { columnId } = req.params;

        const column = await Column.findById(
            columnId
        );

        if (!column) {
            return res.status(404).json({
                success: false,
                message: "Column not found",
            });
        }

        const member = await getMember(
            column.projectId,
            req.user._id
        );

        if (!member) {
            return res.status(403).json({
                success: false,
                message: "Access denied",
            });
        }

        const cards = await Card.find({
            columnId,
        })
            .populate(
                "assigneeId",
                "name email color"
            )
            .sort({ order: 1 });

        res.json({
            success: true,
            cards,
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
/* CREATE CARD */
/* ================================================= */

export const createCard = async (
    req,
    res
) => {
    try {
        const { columnId } = req.params;

        const {
            title,
            assigneeId,
            priority,
        } = req.body;

        const column = await Column.findById(
            columnId
        );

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

        const order =
            await Card.countDocuments({
                columnId,
            });

        const card = await Card.create({
            projectId: column.projectId,
            columnId,
            title,
            assigneeId: assigneeId || null,
            priority:
                priority || "Medium",
            order,
        });

        res.status(201).json({
            success: true,
            card,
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
/* UPDATE CARD */
/* ================================================= */

export const updateCard = async (
    req,
    res
) => {
    try {
        const { cardId } = req.params;

        const card = await Card.findById(
            cardId
        );

        if (!card) {
            return res.status(404).json({
                success: false,
                message: "Card not found",
            });
        }

        const allowed = await canEdit(
            card.projectId,
            req.user._id
        );

        if (!allowed) {
            return res.status(403).json({
                success: false,
                message:
                    "You don't have permission",
            });
        }

        // Object.assign(card, req.body);
        const allowedFields = [
            "title",
            "description",
            "assigneeId",
            "priority",
            "dueDate",
            "subtasks",
            "comments",
            "attachments",
        ];

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                card[field] = req.body[field];
            }
        });

        await card.save();

        res.json({
            success: true,
            card,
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
/* DELETE CARD */
/* ================================================= */

export const deleteCard = async (
    req,
    res
) => {
    try {
        const { cardId } = req.params;

        const card = await Card.findById(
            cardId
        );

        if (!card) {
            return res.status(404).json({
                success: false,
                message: "Card not found",
            });
        }

        const allowed = await canEdit(
            card.projectId,
            req.user._id
        );

        if (!allowed) {
            return res.status(403).json({
                success: false,
                message:
                    "You don't have permission",
            });
        }

        await Card.findByIdAndDelete(
            cardId
        );

        res.json({
            success: true,
            message:
                "Card deleted successfully",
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
/* MOVE CARD */
/* ================================================= */

export const moveCard = async (
    req,
    res
) => {
    try {
        const { cardId } = req.params;

        const {
            targetColumnId,
            order = 0,
        } = req.body;

        const card = await Card.findById(
            cardId
        );

        if (!card) {
            return res.status(404).json({
                success: false,
                message: "Card not found",
            });
        }

        const allowed = await canEdit(
            card.projectId,
            req.user._id
        );

        if (!allowed) {
            return res.status(403).json({
                success: false,
                message:
                    "You don't have permission",
            });
        }

        card.columnId = targetColumnId;
        card.order = order;

        await card.save();

        res.json({
            success: true,
            card,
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
/* ADD COMMENT */
/* ================================================= */

export const addComment = async (
    req,
    res
) => {
    try {
        const { cardId } = req.params;
        const { text } = req.body;

        const card = await Card.findById(
            cardId
        );

        if (!card) {
            return res.status(404).json({
                success: false,
                message: "Card not found",
            });
        }

        const member = await getMember(
            card.projectId,
            req.user._id
        );

        if (!member) {
            return res.status(403).json({
                success: false,
                message: "Access denied",
            });
        }

        card.comments.push({
            authorId: req.user._id,
            text,
            ts: Date.now(),
        });

        await card.save();

        res.json({
            success: true,
            comments:
                card.comments,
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
/* DELETE COMMENT */
/* ================================================= */

export const deleteComment = async (
    req,
    res
) => {
    try {
        const {
            cardId,
            commentId,
        } = req.params;

        const card = await Card.findById(
            cardId
        );

        if (!card) {
            return res.status(404).json({
                success: false,
                message: "Card not found",
            });
        }

        const member = await getMember(
            card.projectId,
            req.user._id
        );

        if (!member) {
            return res.status(403).json({
                success: false,
                message: "Access denied",
            });
        }

        card.comments =
            card.comments.filter(
                (c) =>
                    c._id.toString() !==
                    commentId
            );

        await card.save();

        res.json({
            success: true,
            comments:
                card.comments,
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
/* TOGGLE SUBTASK */
/* ================================================= */

export const toggleSubtask = async (
    req,
    res
) => {
    try {
        const {
            cardId,
            subtaskId,
        } = req.params;

        const card = await Card.findById(
            cardId
        );

        if (!card) {
            return res.status(404).json({
                success: false,
                message: "Card not found",
            });
        }

        const allowed = await canEdit(
            card.projectId,
            req.user._id
        );

        if (!allowed) {
            return res.status(403).json({
                success: false,
                message: "You don't have permission",
            });
        }

        const subtask =
            card.subtasks.id(
                subtaskId
            );

        if (!subtask) {
            return res.status(404).json({
                success: false,
                message:
                    "Subtask not found",
            });
        }

        subtask.done =
            !subtask.done;

        await card.save();

        res.json({
            success: true,
            subtask,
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
/* DELETE ATTACHMENT */
/* ================================================= */

export const deleteAttachment =
    async (req, res) => {
        try {
            const {
                cardId,
                attachmentId,
            } = req.params;

            const card =
                await Card.findById(
                    cardId
                );

            if (!card) {
                return res
                    .status(404)
                    .json({
                        success: false,
                        message:
                            "Card not found",
                    });
            }

            const allowed = await canEdit(
                card.projectId,
                req.user._id
            );

            if (!allowed) {
                return res.status(403).json({
                    success: false,
                    message: "You don't have permission",
                });
            }

            card.attachments =
                card.attachments.filter(
                    (a) =>
                        a._id.toString() !==
                        attachmentId
                );

            await card.save();

            res.json({
                success: true,
                attachments:
                    card.attachments,
            });
        } catch (error) {
            console.log(error);

            res.status(500).json({
                success: false,
                message:
                    "Server Error",
            });
        }
    };