import Exam from "../models/Exam.js";
import Question from "../models/Question.js";
import Result from "../models/Result.js";
import User from "../models/User.js";
import { computeResultHash } from "../utils/hash.js";
import { createLog } from "../utils/logger.js";
import { getPreviousHash } from "../services/integrityService.js";

export const submitExam = async (req, res) => {
  const { examId, answers } = req.body;

  if (!examId || !Array.isArray(answers)) {
    return res.status(400).json({ message: "examId and answers[] are required" });
  }

  const exam = await Exam.findById(examId);
  if (!exam) {
    return res.status(404).json({ message: "Exam not found" });
  }

  const now = new Date();
  if (now < exam.startTime || now > exam.endTime) {
    return res.status(400).json({ message: "Exam submission is allowed only during exam window" });
  }

  const existing = await Result.findOne({ studentId: req.user._id, examId });
  if (existing) {
    return res.status(409).json({ message: "Exam already submitted" });
  }

  const questions = await Question.find({ examId });
  const correctMap = new Map(questions.map((q) => [q._id.toString(), q.correctAnswer]));

  let marks = 0;
  for (const answer of answers) {
    if (correctMap.get(String(answer.questionId)) === String(answer.selectedAnswer)) {
      marks += 1;
    }
  }

  const timestamp = new Date();
  const previousHash = await getPreviousHash();
  const currentHash = computeResultHash({
    studentId: req.user._id.toString(),
    examId: examId.toString(),
    answers,
    marks,
    timestamp,
    previousHash
  });

  const result = await Result.create({
    studentId: req.user._id,
    examId,
    answers,
    marks,
    timestamp,
    previousHash,
    currentHash,
    integrityStatus: "valid"
  });

  await createLog({ userId: req.user._id, action: `Submitted exam ${examId}`, status: "success", ip: req.ip });

  res.status(201).json({
    message: "Exam submitted successfully",
    result
  });
};

export const getStudentResults = async (req, res) => {
  const canAccess = req.user.role === "admin" || req.user._id.toString() === req.params.id;
  if (!canAccess) {
    return res.status(403).json({ message: "Forbidden" });
  }

  const results = await Result.find({ studentId: req.params.id })
    .populate("examId", "title description duration")
    .sort({ timestamp: -1 });

  res.json(results);
};

export const getAllResults = async (req, res) => {
  const results = await Result.find()
    .populate("studentId", "name email role")
    .populate("examId", "title duration")
    .sort({ timestamp: -1 });

  res.json(results);
};

export const getStudents = async (req, res) => {
  const students = await User.find({ role: "student" }).select("name email createdAt role").sort({ createdAt: -1 });
  res.json(students);
};

export const getAdminDashboard = async (req, res) => {
  const now = new Date();
  const [
    totalStudents,
    totalExams,
    publishedExams,
    liveExams,
    upcomingExams,
    endedExams,
    totalQuestions,
    resultsGenerated,
    resultTampered,
    questionTampered
  ] = await Promise.all([
    User.countDocuments({ role: "student" }),
    Exam.countDocuments(),
    Exam.countDocuments({ isPublished: true }),
    Exam.countDocuments({ startTime: { $lte: now }, endTime: { $gte: now } }),
    Exam.countDocuments({ startTime: { $gt: now } }),
    Exam.countDocuments({ endTime: { $lt: now } }),
    Question.countDocuments(),
    Result.countDocuments(),
    Result.countDocuments({ integrityStatus: "tampered" }),
    Question.countDocuments({ integrityStatus: "tampered" })
  ]);
  const tampered = resultTampered + questionTampered;

  res.json({
    totalStudents,
    totalExams,
    publishedExams,
    liveExams,
    upcomingExams,
    endedExams,
    totalQuestions,
    resultsGenerated,
    integrityStatus: tampered > 0 ? "Tampering Detected" : "All Valid",
    tamperedCount: tampered,
    resultTampered,
    questionTampered
  });
};
