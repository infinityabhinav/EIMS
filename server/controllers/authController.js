import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { env } from "../config/env.js";
import { createLog } from "../utils/logger.js";

const signToken = (id, role) => jwt.sign({ id, role }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });

export const register = async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "name, email, and password are required" });
  }

  const existing = await User.findOne({ email });
  if (existing) {
    await createLog({ userId: existing._id, action: "Register duplicate email", status: "failure", ip: req.ip });
    return res.status(409).json({ message: "Email already registered" });
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    role: role && ["student", "admin"].includes(role) ? role : "student"
  });

  await createLog({ userId: user._id, action: "Register", status: "success", ip: req.ip });

  res.status(201).json({
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
    token: signToken(user._id, user.role)
  });
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });

  if (!user) {
    await createLog({ userId: null, action: `Login failed: ${email}`, status: "failure", ip: req.ip });
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    await createLog({ userId: user._id, action: "Login failed: wrong password", status: "failure", ip: req.ip });
    return res.status(401).json({ message: "Invalid credentials" });
  }

  await createLog({ userId: user._id, action: "Login", status: "success", ip: req.ip });

  res.json({
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
    token: signToken(user._id, user.role)
  });
};
