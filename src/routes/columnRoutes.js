import express from "express";

import auth from "../middleware/auth.js";

import {
    getColumns,
    createColumn,
    updateColumn,
    deleteColumn,
    reorderColumns,
} from "../controllers/columnController.js";

const router = express.Router();

/* ====================================== */
/* ALL ROUTES REQUIRE LOGIN */
/* ====================================== */

router.use(auth);

/* ====================================== */
/* COLUMN ROUTES */
/* ====================================== */

// Get all columns of project
router.get(
    "/project/:projectId",
    getColumns
);

// Create new column
router.post(
    "/project/:projectId",
    createColumn
);

// Update column title
router.put(
    "/:columnId",
    updateColumn
);

// Delete column
router.delete(
    "/:columnId",
    deleteColumn
);

// Reorder columns
router.put(
    "/project/:projectId/reorder",
    reorderColumns
);

export default router;