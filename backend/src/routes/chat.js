import express from "express";
import jwt from "jsonwebtoken";
import { v4 as uuidv4 } from "uuid";
import { db, saveDb } from "../data/store.js";
import { requireAdmin, requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.post("/session", (req, res) => {
  const { sessionId, customerName, customerEmail } = req.body || {};
  const normalizedSessionId = String(sessionId || "").trim() || uuidv4();
  const authUser = parseOptionalUser(req);

  let conversation = db.chats.find((entry) => entry.sessionId === normalizedSessionId);
  if (!conversation) {
    conversation = {
      id: uuidv4(),
      sessionId: normalizedSessionId,
      userId: authUser?.userId || null,
      customerName: sanitizeName(customerName) || authUser?.name || "Customer",
      customerEmail: sanitizeEmail(customerEmail) || authUser?.email || "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messages: []
    };
    db.chats.unshift(conversation);
    saveDb();
  }

  res.json({
    conversationId: conversation.id,
    sessionId: conversation.sessionId,
    customerName: conversation.customerName,
    customerEmail: conversation.customerEmail
  });
});

router.get("/messages", (req, res) => {
  const sessionId = String(req.query.sessionId || "").trim();

  if (!sessionId) {
    res.status(400).json({ message: "sessionId is required" });
    return;
  }

  const conversation = db.chats.find((entry) => entry.sessionId === sessionId);
  if (!conversation) {
    res.json([]);
    return;
  }

  res.json(conversation.messages || []);
});

router.post("/messages", (req, res) => {
  const { sessionId, text, customerName, customerEmail } = req.body || {};

  if (!String(sessionId || "").trim()) {
    res.status(400).json({ message: "sessionId is required" });
    return;
  }

  const messageText = String(text || "").trim();
  if (!messageText) {
    res.status(400).json({ message: "Message text is required" });
    return;
  }

  let conversation = db.chats.find((entry) => entry.sessionId === String(sessionId).trim());
  if (!conversation) {
    const authUser = parseOptionalUser(req);
    conversation = {
      id: uuidv4(),
      sessionId: String(sessionId).trim(),
      userId: authUser?.userId || null,
      customerName: sanitizeName(customerName) || authUser?.name || "Customer",
      customerEmail: sanitizeEmail(customerEmail) || authUser?.email || "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messages: []
    };
    db.chats.unshift(conversation);
  }

  if (customerName) {
    conversation.customerName = sanitizeName(customerName) || conversation.customerName;
  }

  if (customerEmail) {
    conversation.customerEmail = sanitizeEmail(customerEmail) || conversation.customerEmail;
  }

  const message = {
    id: uuidv4(),
    sender: "customer",
    text: messageText,
    createdAt: new Date().toISOString()
  };

  conversation.messages.push(message);
  conversation.updatedAt = message.createdAt;
  saveDb();
  res.status(201).json(message);
});

router.get("/admin/conversations", requireAuth, requireAdmin, (_req, res) => {
  const conversations = db.chats
    .map((entry) => {
      const lastMessage = entry.messages.length > 0 ? entry.messages[entry.messages.length - 1] : null;
      const unreadCount = entry.messages.filter((msg) => msg.sender === "customer" && !msg.readByAdmin).length;

      return {
        id: entry.id,
        sessionId: entry.sessionId,
        customerName: entry.customerName || "Customer",
        customerEmail: entry.customerEmail || "",
        createdAt: entry.createdAt,
        updatedAt: entry.updatedAt,
        lastMessage: lastMessage?.text || "",
        lastMessageAt: lastMessage?.createdAt || entry.updatedAt,
        unreadCount
      };
    })
    .sort((a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime());

  res.json(conversations);
});

router.get("/admin/conversations/:conversationId/messages", requireAuth, requireAdmin, (req, res) => {
  const conversation = db.chats.find((entry) => entry.id === req.params.conversationId);
  if (!conversation) {
    res.status(404).json({ message: "Conversation not found" });
    return;
  }

  for (const message of conversation.messages) {
    if (message.sender === "customer") {
      message.readByAdmin = true;
    }
  }

  saveDb();
  res.json(conversation.messages);
});

router.post("/admin/conversations/:conversationId/reply", requireAuth, requireAdmin, (req, res) => {
  const conversation = db.chats.find((entry) => entry.id === req.params.conversationId);
  if (!conversation) {
    res.status(404).json({ message: "Conversation not found" });
    return;
  }

  const messageText = String(req.body?.text || "").trim();
  if (!messageText) {
    res.status(400).json({ message: "Message text is required" });
    return;
  }

  const message = {
    id: uuidv4(),
    sender: "admin",
    text: messageText,
    createdAt: new Date().toISOString(),
    readByAdmin: true
  };

  conversation.messages.push(message);
  conversation.updatedAt = message.createdAt;
  saveDb();
  res.status(201).json(message);
});

function parseOptionalUser(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return null;
  }

  const token = authHeader.split(" ")[1];

  try {
    return jwt.verify(token, process.env.JWT_SECRET || "dev-secret");
  } catch (_error) {
    return null;
  }
}

function sanitizeName(value) {
  const trimmed = String(value || "").trim();
  return trimmed ? trimmed.slice(0, 120) : "";
}

function sanitizeEmail(value) {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) ? trimmed.slice(0, 180) : "";
}

export default router;
