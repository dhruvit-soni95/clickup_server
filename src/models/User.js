import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },

        password: {
            type: String,
            required: true,
        },

        color: {
            type: String,
            default: "#4338CA",
        },
    },
    {
        timestamps: true,
    }
);

export default mongoose.model("User", UserSchema);