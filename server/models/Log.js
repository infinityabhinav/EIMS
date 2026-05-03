import mongoose from "mongoose";

const logSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    action: { type: String, required: true },
    status: { type: String, enum: ["success", "failure"], required: true },
    ip: { type: String, default: "unknown" }
  },
  { timestamps: { createdAt: "timestamp", updatedAt: false } }
);

export default mongoose.model("Log", logSchema);
