import mongoose from "mongoose";

const resultSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    examId: { type: mongoose.Schema.Types.ObjectId, ref: "Exam", required: true, index: true },
    answers: [{ questionId: String, selectedAnswer: String }],
    marks: { type: Number, required: true },
    timestamp: { type: Date, required: true },
    previousHash: { type: String, required: true },
    currentHash: { type: String, required: true, index: true },
    integrityStatus: {
      type: String,
      enum: ["valid", "tampered"],
      default: "valid"
    }
  },
  { timestamps: true }
);

resultSchema.index({ studentId: 1, examId: 1 }, { unique: true });

export default mongoose.model("Result", resultSchema);
