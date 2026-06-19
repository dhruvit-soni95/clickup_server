import mongoose from "mongoose";

const SubtaskSchema = new mongoose.Schema(
    {
        text: String,

        done: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
);

const CommentSchema = new mongoose.Schema(
    {
        authorId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },

        text: String,

        ts: {
            type: Date,
            default: Date.now,
        },
    },
    {
        _id: true,
    }
);

const AttachmentSchema = new mongoose.Schema(
    {
        name: String,

        url: String,
        
        dataUrl: String,

        type: String,

        size: Number,

        isImage: {
            type: Boolean,
            default: false,
        },
    },
    {
        _id: true,
    }
);

const CardSchema = new mongoose.Schema(
    {
        projectId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Project",
            required: true,
        },

        columnId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Column",
            required: true,
        },

        title: {
            type: String,
            required: true,
            trim: true,
        },

        description: {
            type: String,
            default: "",
        },

        assigneeId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
        },

        priority: {
            type: String,
            enum: ["Low", "Medium", "High"],
            default: "Medium",
        },

        dueDate: {
            type: Date,
            default: null,
        },

        subtasks: [SubtaskSchema],

        comments: [CommentSchema],

        attachments: [AttachmentSchema],

        order: {
            type: Number,
            default: 0,
        },
    },
    {
        timestamps: true,
    }
);

export default mongoose.model("Card", CardSchema);