import { Router } from "express";
import { addQuestion, getQuestionsByExam, getQuestionIntegrityByExam } from "../controllers/questionController.js";
import { verifyToken, checkRole } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/add", verifyToken, checkRole("admin"), addQuestion);
router.get("/exam/:examId", verifyToken, getQuestionsByExam);
router.get("/integrity/:examId", verifyToken, getQuestionIntegrityByExam);

export default router;
