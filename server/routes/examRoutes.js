import { Router } from "express";
import { createExam, getAllExams, getExamById } from "../controllers/examController.js";
import { verifyToken, checkRole } from "../middleware/authMiddleware.js";
import { submitExam } from "../controllers/resultController.js";

const router = Router();

router.post("/create", verifyToken, checkRole("admin"), createExam);
router.get("/all", verifyToken, getAllExams);
router.get("/:id", verifyToken, getExamById);
router.post("/submit", verifyToken, checkRole("student"), submitExam);

export default router;
