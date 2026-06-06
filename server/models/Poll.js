import mongoose from "mongoose";

const pollSchema = new mongoose.Schema(
  {
    roomId: { type: String, required: true },
    question: { type: String, required: true },
    options: [{ type: String }],
    votes: [{ type: Number, default: 0 }],
    voters: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("Poll", pollSchema);
