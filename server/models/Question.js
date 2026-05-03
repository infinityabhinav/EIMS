import mongoose from "mongoose";

const questionSchema = new mongoose.Schema(
  {
    examId: { type: mongoose.Schema.Types.ObjectId, ref: "Exam", required: true, index: true },
    question: { type: String, required: true },
    options: {
      type: [String],
      validate: {
        validator: (value) => Array.isArray(value) && value.length >= 2,
        message: "At least 2 options are required"
      }
    },
    correctAnswer: { type: String, required: true },
    encryptedPayload: { type: String, default: null },
    questionTimestamp: { type: Date, required: true, default: Date.now },
    previousHash: { type: String, required: true, default: "GENESIS" },
    currentHash: { type: String, required: true, index: true },
    integrityStatus: {
      type: String,
      enum: ["valid", "tampered"],
      default: "valid"
    }
  },
  { timestamps: true }
);

export default mongoose.model("Question", questionSchema);
