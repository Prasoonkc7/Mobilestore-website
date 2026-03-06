import express from "express";
import { db, saveDb } from "../data/store.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.get("/profile", requireAuth, (req, res) => {
  const user = db.users.find((entry) => entry.id === req.user.userId);
  if (!user) {
    res.status(404).json({ message: "User not found" });
    return;
  }

  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    address: user.address,
    role: user.role
  });
});

router.put("/profile", requireAuth, (req, res) => {
  const user = db.users.find((entry) => entry.id === req.user.userId);
  if (!user) {
    res.status(404).json({ message: "User not found" });
    return;
  }

  user.name = req.body.name || user.name;
  user.phone = req.body.phone || user.phone;
  user.address = req.body.address || user.address;
  saveDb();

  res.json({ message: "Profile updated" });
});

router.get("/orders", requireAuth, (req, res) => {
  const orders = db.orders.filter((order) => order.userId === req.user.userId);
  res.json(orders);
});

export default router;