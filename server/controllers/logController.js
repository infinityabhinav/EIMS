import Log from "../models/Log.js";

export const getLogs = async (req, res) => {
  const logs = await Log.find().populate("userId", "name email role").sort({ timestamp: -1 }).limit(500);
  res.json(logs);
};
