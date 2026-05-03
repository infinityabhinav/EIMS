import { verifyIntegrity, verifyQuestionIntegrity } from "../services/integrityService.js";
import { createLog } from "../utils/logger.js";

export const verifyIntegrityController = async (req, res) => {
  const [resultIntegrity, questionIntegrity] = await Promise.all([verifyIntegrity(), verifyQuestionIntegrity()]);

  await createLog({
    userId: req.user._id,
    action: "Integrity verification run",
    status: "success",
    ip: req.ip
  });

  res.json({
    ...resultIntegrity,
    questionIntegrity
  });
};
