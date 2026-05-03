import Log from "../models/Log.js";

export const createLog = async ({ userId = null, action, status, ip }) => {
  try {
    await Log.create({ userId, action, status, ip });
  } catch (error) {
    console.error("Log write failed:", error.message);
  }
};
