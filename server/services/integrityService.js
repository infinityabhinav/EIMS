import Result from "../models/Result.js";
import Question from "../models/Question.js";
import { computeResultHash, computeQuestionHash } from "../utils/hash.js";

export const getPreviousHash = async () => {
  const lastResult = await Result.findOne().sort({ timestamp: -1, _id: -1 }).select("currentHash");
  return lastResult?.currentHash || "GENESIS";
};

export const getPreviousQuestionHash = async (examId) => {
  const lastQuestion = await Question.findOne({ examId }).sort({ questionTimestamp: -1, _id: -1 }).select("currentHash");
  return lastQuestion?.currentHash || "GENESIS";
};

export const verifyIntegrity = async () => {
  const results = await Result.find().sort({ timestamp: 1, _id: 1 });
  let previousHash = "GENESIS";
  const tampered = [];

  for (const result of results) {
    const recalculated = computeResultHash({
      studentId: result.studentId,
      examId: result.examId,
      answers: result.answers,
      marks: result.marks,
      timestamp: result.timestamp,
      previousHash
    });

    const valid = result.previousHash === previousHash && result.currentHash === recalculated;

    if (!valid) {
      tampered.push(result._id.toString());
      if (result.integrityStatus !== "tampered") {
        result.integrityStatus = "tampered";
        await result.save();
      }
    } else if (result.integrityStatus !== "valid") {
      result.integrityStatus = "valid";
      await result.save();
    }

    previousHash = result.currentHash;
  }

  const tamperedDetails = tampered.length
    ? await Result.find({ _id: { $in: tampered } })
        .populate("studentId", "name email")
        .populate("examId", "title")
        .sort({ timestamp: -1 })
        .then((items) =>
          items.map((item) => ({
            resultId: item._id.toString(),
            studentName: item.studentId?.name || "Unknown student",
            studentEmail: item.studentId?.email || "",
            examTitle: item.examId?.title || "Unknown exam",
            marks: item.marks,
            timestamp: item.timestamp,
            currentHash: item.currentHash
          }))
        )
    : [];

  return {
    totalRecords: results.length,
    validRecords: results.length - tampered.length,
    tamperedRecords: tampered.length,
    tamperedIds: tampered,
    tamperedDetails
  };
};

export const verifyQuestionIntegrity = async (examId = null) => {
  const filter = examId ? { examId } : {};
  const questions = await Question.find(filter).sort({ examId: 1, questionTimestamp: 1, _id: 1 });
  const tampered = [];

  let currentExamId = null;
  let previousHash = "GENESIS";

  for (const question of questions) {
    const questionExamId = String(question.examId);
    if (questionExamId !== currentExamId) {
      currentExamId = questionExamId;
      previousHash = "GENESIS";
    }

    // Backfill legacy records created before hash-chain fields existed.
    if (!question.questionTimestamp || !question.previousHash || !question.currentHash) {
      const backfillTimestamp = question.questionTimestamp || question.createdAt || new Date();
      question.questionTimestamp = backfillTimestamp;
      question.previousHash = previousHash;
      question.currentHash = computeQuestionHash({
        examId: question.examId,
        question: question.question,
        options: question.options,
        correctAnswer: question.correctAnswer,
        timestamp: backfillTimestamp,
        previousHash
      });
      question.integrityStatus = "valid";
      await question.save();
      previousHash = question.currentHash;
      continue;
    }

    const recalculated = computeQuestionHash({
      examId: question.examId,
      question: question.question,
      options: question.options,
      correctAnswer: question.correctAnswer,
      timestamp: question.questionTimestamp,
      previousHash
    });

    const valid = question.previousHash === previousHash && question.currentHash === recalculated;

    if (!valid) {
      tampered.push(question._id.toString());
      if (question.integrityStatus !== "tampered") {
        question.integrityStatus = "tampered";
        await question.save();
      }
    } else if (question.integrityStatus !== "valid") {
      question.integrityStatus = "valid";
      await question.save();
    }

    previousHash = question.currentHash;
  }

  let tamperedPapers = [];
  if (tampered.length > 0) {
    const tamperedDocs = await Question.find({ _id: { $in: tampered } }).populate("examId", "title");
    const grouped = new Map();

    for (const doc of tamperedDocs) {
      const id = String(doc.examId?._id || doc.examId);
      const title = doc.examId?.title || "Unknown Exam";
      const latestDate = doc.updatedAt || doc.questionTimestamp || doc.createdAt;
      const current = grouped.get(id) || { examId: id, title, tamperedQuestions: 0, latestTamperedAt: latestDate };
      current.tamperedQuestions += 1;
      if (latestDate && new Date(latestDate) > new Date(current.latestTamperedAt)) {
        current.latestTamperedAt = latestDate;
      }
      grouped.set(id, current);
    }

    tamperedPapers = Array.from(grouped.values()).sort(
      (a, b) => new Date(b.latestTamperedAt || 0) - new Date(a.latestTamperedAt || 0)
    );
  }

  return {
    totalRecords: questions.length,
    validRecords: questions.length - tampered.length,
    tamperedRecords: tampered.length,
    tamperedIds: tampered,
    tamperedPapers
  };
};
