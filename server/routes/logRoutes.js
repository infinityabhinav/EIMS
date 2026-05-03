import { Router } from "express";
import { getLogs } from "../controllers/logController.js";
import { verifyToken, checkRole } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", verifyToken, checkRole("admin"), getLogs);

export default router;
