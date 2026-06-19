import express from "express";

import auth from "../middleware/auth.js";

import {
    createProject,
    getProjects,
    getProject,
    updateProject,
    deleteProject,
} from "../controllers/projectController.js";

const router = express.Router();

/* ====================================== */
/* ALL ROUTES REQUIRE LOGIN */
/* ====================================== */

router.use(auth);

/* ====================================== */
/* PROJECT ROUTES */
/* ====================================== */

// Create project
router.post("/", createProject);

// Get all my projects
router.get("/", getProjects);

// Get single project with
// columns + cards + members
router.get("/:id", getProject);

// Update project
router.put("/:id", updateProject);

// Delete project
router.delete("/:id", deleteProject);

export default router;