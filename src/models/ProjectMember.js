import mongoose from "mongoose";

const ProjectMemberSchema = new mongoose.Schema(
    {
        projectId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Project",
            required: true,
        },

        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        role: {
            type: String,
            enum: ["Owner", "Editor", "Viewer"],
            default: "Viewer",
        },
    },
    {
        timestamps: true,
    }
);

ProjectMemberSchema.index(
    { projectId: 1, userId: 1 },
    { unique: true }
);

export default mongoose.model(
    "ProjectMember",
    ProjectMemberSchema
);