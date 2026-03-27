import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { v4 as uuidv4 } from "uuid";
import { db, saveDb } from "../data/store.js";
import {
  adminLoginLimiter,
  authLimiter,
  loginLimiter,
  registerLimiter
} from "../middleware/security.js";

const router = express.Router();

const adminUsername = process.env.ADMIN_USERNAME || "admin";
const adminPassword = process.env.ADMIN_PASSWORD || "admin12345";
const defaultAdminPasswordHash = bcrypt.hashSync(adminPassword, 10);

if (!db.users.some((user) => user.email === "admin@mobilestore.com")) {
  db.users.push({
    id: uuidv4(),
    username: adminUsername,
    name: "Store Admin",
    email: "admin@mobilestore.com",
    passwordHash: defaultAdminPasswordHash,
    phone: "9800000001",
    address: "Kathmandu",
    role: "admin",
    createdAt: new Date().toISOString()
  });
  saveDb();
}

router.post("/register", registerLimiter, async (req, res) => {
  const { name, email, password, phone, address } = req.body;

  if (!name || !email || !password) {
    res.status(400).json({ message: "Name, email and password are required" });
    return;
  }

  if (db.users.some((user) => user.email.toLowerCase() === email.toLowerCase())) {
    res.status(409).json({ message: "Email already registered" });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = {
    id: uuidv4(),
    name,
    email,
    passwordHash,
    phone: phone || "",
    address: address || "",
    role: "user",
    createdAt: new Date().toISOString()
  };

  db.users.push(user);
  saveDb();

  const token = jwt.sign(
    { userId: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET || "dev-secret",
    { expiresIn: "7d" }
  );

  res.status(201).json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  });
});

router.post("/login", loginLimiter, async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ message: "Email and password are required" });
    return;
  }

  const user = db.users.find((entry) => entry.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    res.status(401).json({ message: "Invalid credentials" });
    return;
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    res.status(401).json({ message: "Invalid credentials" });
    return;
  }

  const token = jwt.sign(
    { userId: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET || "dev-secret",
    { expiresIn: "7d" }
  );

  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role }
  });
});

router.post("/admin/login", adminLoginLimiter, async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    res.status(400).json({ message: "Username and password are required" });
    return;
  }

  const normalizedUsername = String(username).trim().toLowerCase();
  const adminUser = db.users.find(
    (entry) =>
      entry.role === "admin" &&
      String(entry.username || "").toLowerCase() === normalizedUsername
  );

  if (!adminUser) {
    res.status(401).json({ message: "Invalid admin credentials" });
    return;
  }

  const isMatch = await bcrypt.compare(password, adminUser.passwordHash);
  if (!isMatch) {
    res.status(401).json({ message: "Invalid admin credentials" });
    return;
  }

  const token = jwt.sign(
    { userId: adminUser.id, email: adminUser.email, role: adminUser.role },
    process.env.JWT_SECRET || "dev-secret",
    { expiresIn: "7d" }
  );

  res.json({
    token,
    user: {
      id: adminUser.id,
      name: adminUser.name,
      email: adminUser.email,
      role: adminUser.role,
      username: adminUser.username || adminUsername
    }
  });
});

router.post("/reset-password", authLimiter, async (req, res) => {
  const { email, newPassword } = req.body;

  if (!email || !newPassword) {
    res.status(400).json({ message: "Email and new password are required" });
    return;
  }

  const user = db.users.find((entry) => entry.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    res.status(404).json({ message: "User not found" });
    return;
  }

  user.passwordHash = await bcrypt.hash(newPassword, 10);
  saveDb();
  res.json({ message: "Password reset successful" });
});

export default router;