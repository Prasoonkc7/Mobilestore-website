import express from "express";
import { v4 as uuidv4 } from "uuid";
import { db, saveDb } from "../data/store.js";
import { buildEsewaPayment, buildKhaltiPayment } from "../services/paymentService.js";
import { sendOrderConfirmation } from "../services/notificationService.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.post("/", async (req, res) => {
  const { customer, paymentMethod, items } = req.body;

  if (!customer?.name || !customer?.phone || !customer?.email || !customer?.address || !customer?.city) {
    res.status(400).json({ message: "Customer details are required" });
    return;
  }

  if (!isValidEmail(customer.email)) {
    res.status(400).json({ message: "A valid customer email is required" });
    return;
  }

  if (!Array.isArray(items) || items.length === 0) {
    res.status(400).json({ message: "At least one item is required" });
    return;
  }

  const orderItems = items
    .map((item) => {
      const product = db.products.find((entry) => entry.id === item.id);
      if (!product) return null;

      return {
        productId: product.id,
        name: product.name,
        unitPrice: product.price,
        quantity: item.quantity,
        subtotal: product.price * item.quantity
      };
    })
    .filter(Boolean);

  if (orderItems.length === 0) {
    res.status(400).json({ message: "No valid products found in cart" });
    return;
  }

  const shippingCost = totalShippingCost(orderItems);
  const total = orderItems.reduce((sum, item) => sum + item.subtotal, 0) + shippingCost;
  const order = {
    id: uuidv4(),
    userId: req.body.userId || null,
    customer,
    paymentMethod,
    items: orderItems,
    shippingCost,
    total,
    status: paymentMethod === "cod" ? "confirmed" : "pending-payment",
    createdAt: new Date().toISOString()
  };

  db.orders.unshift(order);
  saveDb();
  const notifications = await sendOrderConfirmation(order);

  if (paymentMethod === "esewa") {
    res.json({ orderId: order.id, ...buildEsewaPayment(order), notifications });
    return;
  }

  if (paymentMethod === "khalti") {
    res.json({ orderId: order.id, ...buildKhaltiPayment(order), notifications });
    return;
  }

  res.json({ orderId: order.id, provider: "cod", notifications });
});

router.get("/me/history", requireAuth, (req, res) => {
  const userOrders = db.orders.filter((order) => order.userId === req.user.userId);
  res.json(userOrders);
});

router.get("/:orderId", (req, res) => {
  const order = db.orders.find((entry) => entry.id === req.params.orderId);

  if (!order) {
    res.status(404).json({ message: "Order not found" });
    return;
  }

  res.json(order);
});

function totalShippingCost(orderItems) {
  const quantity = orderItems.reduce((sum, item) => sum + item.quantity, 0);
  return quantity >= 3 ? 0 : 150;
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email));
}

export default router;