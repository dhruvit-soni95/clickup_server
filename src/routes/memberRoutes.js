import express from "express";

import auth from "../middleware/auth.js";

import {
    getMembers,
    inviteMember,
    updateMemberRole,
    removeMember,
} from "../controllers/memberController.js";

const router = express.Router();

/* ====================================== */
/* ALL ROUTES REQUIRE LOGIN */
/* ====================================== */

router.use(auth);

/* ====================================== */
/* MEMBER ROUTES */
/* ====================================== */

// Get all project members
// GET /api/projects/:projectId/members
router.get(
    "/:projectId/members",
    getMembers
);

// Invite member to project
// POST /api/projects/:projectId/members
router.post(
    "/:projectId/members",
    inviteMember
);

// Update member role
// PUT /api/projects/:projectId/members/:memberId
router.put(
    "/:projectId/members/:memberId",
    updateMemberRole
);

// Remove member
// DELETE /api/projects/:projectId/members/:memberId
router.delete(
    "/:projectId/members/:memberId",
    removeMember
);

export default router;