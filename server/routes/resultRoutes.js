import { Router } from "express";
import {
  submitExam,
  getStudentResults,
  getAllResults,
  getStudents,
  getAdminDashboard
} from "../controllers/resultController.js";
import { verifyToken, checkRole } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/submit", verifyToken, checkRole("student"), submitExam);
router.get("/student/:id", verifyToken, getStudentResults);
router.get("/all", verifyToken, checkRole("admin"), getAllResults);
router.get("/students", verifyToken, checkRole("admin"), getStudents);
router.get("/dashboard/admin", verifyToken, checkRole("admin"), getAdminDashboard);

export default router;
