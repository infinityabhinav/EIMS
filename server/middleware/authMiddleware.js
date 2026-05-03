import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import User from "../models/User.js";
import { createLog } from "../utils/logger.js";

export const verifyToken = async (req, res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    await createLog({ userId: null, action: "Missing token", status: "failure", ip: req.ip });
    return res.status(401).json({ message: "Unauthorized" });
  }

  const token = header.split(" ")[1];
  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    const user = await User.findById(decoded.id).select("_id name email role");
    if (!user) {
      return res.status(401).json({ message: "Invalid token" });
    }
    req.user = user;
    next();
  } catch (error) {
    await createLog({ userId: null, action: "Invalid token", status: "failure", ip: req.ip });
    return res.status(401).json({ message: "Unauthorized" });
  }
};

export const checkRole = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    createLog({
      userId: req.user?._id || null,
      action: `Unauthorized role access attempt on ${req.originalUrl}`,
      status: "failure",
      ip: req.ip
    });
    return res.status(403).json({ message: "Forbidden" });
  }
  next();
};
