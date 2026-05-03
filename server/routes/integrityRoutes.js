import { Router } from "express";
import { verifyIntegrityController } from "../controllers/integrityController.js";
import { verifyToken, checkRole } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/verify", verifyToken, checkRole("admin"), verifyIntegrityController);

export default router;
