import express from "express";

import auth from "../middleware/auth.js";

import {
    getCards,
    createCard,
    updateCard,
    deleteCard,
    moveCard,
    addComment,
    deleteComment,
    toggleSubtask,
    deleteAttachment,
} from "../controllers/cardController.js";

const router = express.Router();

/* ====================================== */
/* ALL ROUTES REQUIRE LOGIN */
/* ====================================== */

router.use(auth);

/* ====================================== */
/* CARD CRUD */
/* ====================================== */

// Get all cards of a column
router.get(
    "/column/:columnId",
    getCards
);

// Create card in column
router.post(
    "/column/:columnId",
    createCard
);

// Update card
router.put(
    "/:cardId",
    updateCard
);

// Delete card
router.delete(
    "/:cardId",
    deleteCard
);

/* ====================================== */
/* MOVE CARD */
/* ====================================== */

router.put(
    "/:cardId/move",
    moveCard
);

/* ====================================== */
/* COMMENTS */
/* ====================================== */

// Add comment
router.post(
    "/:cardId/comments",
    addComment
);

// Delete comment
router.delete(
    "/:cardId/comments/:commentId",
    deleteComment
);

/* ====================================== */
/* SUBTASKS */
/* ====================================== */

// Toggle subtask done/undone
router.patch(
    "/:cardId/subtasks/:subtaskId",
    toggleSubtask
);

/* ====================================== */
/* ATTACHMENTS */
/* ====================================== */

// Delete attachment
router.delete(
    "/:cardId/attachments/:attachmentId",
    deleteAttachment
);

export default router;