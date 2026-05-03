import bcrypt from "bcryptjs";
import Question from "../models/Question.js";
import Exam from "../models/Exam.js";
import User from "../models/User.js";
import { createLog } from "../utils/logger.js";
import { computeQuestionHash, decryptText, encryptText } from "../utils/hash.js";
import { getPreviousQuestionHash, verifyQuestionIntegrity } from "../services/integrityService.js";

const QUESTION_KEY = process.env.JWT_SECRET;

export const addQuestion = async (req, res) => {
  try {
    const { examId, question, options, correctAnswer, encrypt = false } = req.body;
    const normalizedQuestion = String(question || "").trim();
    const normalizedOptions = Array.isArray(options)
      ? options.map((opt) => String(opt || "").trim()).filter(Boolean)
      : [];
    const normalizedAnswer = String(correctAnswer || "").trim();

    if (!examId || !normalizedQuestion) {
      return res.status(400).json({ message: "examId and question are required" });
    }
    if (normalizedOptions.length < 2) {
      return res.status(400).json({ message: "At least 2 non-empty options are required" });
    }
    if (!normalizedAnswer) {
      return res.status(400).json({ message: "correctAnswer is required" });
    }
    if (!normalizedOptions.includes(normalizedAnswer)) {
      return res.status(400).json({ message: "correctAnswer must match one of the provided options exactly" });
    }

    const exam = await Exam.findById(examId);
    if (!exam) {
      return res.status(404).json({ message: "Exam not found" });
    }

    const now = new Date();
    if (now >= exam.startTime) {
      await createLog({
        userId: req.user._id,
        action: `Blocked question modification for exam ${exam._id} after start time`,
        status: "failure",
        ip: req.ip
      });
      return res.status(403).json({ message: "Questions cannot be modified after exam start time" });
    }

    const payload = encrypt
      ? encryptText(
          JSON.stringify({
            question: normalizedQuestion,
            options: normalizedOptions,
            correctAnswer: normalizedAnswer
          }),
          QUESTION_KEY
        )
      : null;

    const questionTimestamp = new Date();
    const previousHash = await getPreviousQuestionHash(examId);
    const currentHash = computeQuestionHash({
      examId,
      question: normalizedQuestion,
      options: normalizedOptions,
      correctAnswer: normalizedAnswer,
      timestamp: questionTimestamp,
      previousHash
    });

    const doc = await Question.create({
      examId,
      question: normalizedQuestion,
      options: normalizedOptions,
      correctAnswer: normalizedAnswer,
      encryptedPayload: payload,
      questionTimestamp,
      previousHash,
      currentHash,
      integrityStatus: "valid"
    });

    await createLog({ userId: req.user._id, action: `Added question ${doc._id}`, status: "success", ip: req.ip });
    res.status(201).json(doc);
  } catch (error) {
    console.error("addQuestion failed:", error.message);
    res.status(500).json({ message: "Failed to add question" });
  }
};

export const getQuestionsByExam = async (req, res) => {
  const exam = await Exam.findById(req.params.examId);
  if (!exam) {
    return res.status(404).json({ message: "Exam not found" });
  }

  const now = new Date();
  const isStudent = req.user.role === "student";
  const isPrivileged = req.user.role === "admin";

  if (isPrivileged) {
    const accessPassword = req.headers["x-access-password"];
    if (!accessPassword) {
      return res.status(401).json({ message: "Password confirmation required to view question paper." });
    }

    const dbUser = await User.findById(req.user._id).select("password");
    const ok = await bcrypt.compare(String(accessPassword), dbUser.password);
    if (!ok) {
      await createLog({
        userId: req.user._id,
        action: `Failed password confirmation for viewing paper ${exam._id}`,
        status: "failure",
        ip: req.ip
      });
      return res.status(401).json({ message: "Invalid password. Access denied." });
    }

    await createLog({
      userId: req.user._id,
      action: `Question paper viewed for exam ${exam._id}`,
      status: "success",
      ip: req.ip
    });
  }

  if (isStudent && (now < exam.startTime || now > exam.endTime)) {
    await createLog({
      userId: req.user._id,
      action: `Pre-time/late question access attempt for exam ${exam._id}`,
      status: "failure",
      ip: req.ip
    });
    return res.status(403).json({ message: "Question paper is locked outside exam window" });
  }

  if (isStudent) {
    const questionIntegrity = await verifyQuestionIntegrity(req.params.examId);
    if (questionIntegrity.tamperedRecords > 0) {
      await createLog({
        userId: req.user._id,
        action: `Question tampering detected for exam ${exam._id}`,
        status: "failure",
        ip: req.ip
      });
      return res.status(409).json({ message: "Question paper integrity compromised. Contact admin." });
    }
  }

  const questions = await Question.find({ examId: req.params.examId }).lean();

  const sanitized = questions.map((q) => {
    const item = { _id: q._id, examId: q.examId, options: q.options, question: q.question };

    if (req.user.role !== "student") {
      item.correctAnswer = q.correctAnswer;
      if (q.encryptedPayload) {
        item.decryptedPreview = JSON.parse(decryptText(q.encryptedPayload, QUESTION_KEY));
      }
    }

    return item;
  });

  res.json(sanitized);
};

export const getQuestionIntegrityByExam = async (req, res) => {
  const exam = await Exam.findById(req.params.examId).lean();
  if (!exam) {
    return res.status(404).json({ message: "Exam not found" });
  }

  const report = await verifyQuestionIntegrity(req.params.examId);
  res.json({
    examId: exam._id,
    examTitle: exam.title,
    startTime: exam.startTime,
    endTime: exam.endTime,
    status: report.tamperedRecords > 0 ? "tampered" : "valid",
    ...report
  });
};
