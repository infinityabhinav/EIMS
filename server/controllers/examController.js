import Exam from "../models/Exam.js";
import { createLog } from "../utils/logger.js";

export const createExam = async (req, res) => {
  const { title, description, duration, startTime, endTime, isPublished = true } = req.body;

  if (!title || !duration || !startTime || !endTime) {
    return res.status(400).json({ message: "title, duration, startTime, endTime are required" });
  }

  const start = new Date(startTime);
  const end = new Date(endTime);
  const now = new Date();

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return res.status(400).json({ message: "Invalid startTime or endTime" });
  }
  if (end <= start) {
    return res.status(400).json({ message: "endTime must be after startTime" });
  }
  if (end <= now) {
    return res.status(400).json({ message: "Cannot create exam that is already expired" });
  }

  const normalizedTitle = String(title).trim();
  const duplicate = await Exam.findOne({
    title: { $regex: `^${normalizedTitle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" }
  }).lean();
  if (duplicate) {
    return res.status(409).json({ message: "Exam title already exists. Use a different name." });
  }

  const exam = await Exam.create({
    title: normalizedTitle,
    description,
    duration,
    startTime: start,
    endTime: end,
    isPublished,
    createdBy: req.user._id
  });

  await createLog({ userId: req.user._id, action: `Created exam ${exam._id}`, status: "success", ip: req.ip });
  res.status(201).json(exam);
};

export const getAllExams = async (req, res) => {
  const query = req.user.role === "admin" ? {} : { isPublished: true };
  const exams = await Exam.find(query).sort({ startTime: 1 }).populate("createdBy", "name email role");
  res.json(exams);
};

export const getExamById = async (req, res) => {
  const exam = await Exam.findById(req.params.id).populate("createdBy", "name email role");
  if (!exam) {
    return res.status(404).json({ message: "Exam not found" });
  }
  res.json(exam);
};
