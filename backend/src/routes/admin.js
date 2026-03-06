import express from "express";
import { v4 as uuidv4 } from "uuid";
import { db, saveDb } from "../data/store.js";
import { requireAdmin, requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.use(requireAuth, requireAdmin);

router.get("/dashboard", (_req, res) => {
  const revenue = db.orders.reduce((sum, order) => sum + order.total, 0);
  const pendingOrders = db.orders.filter((order) => order.status !== "delivered").length;

  res.json({
    totalProducts: db.products.length,
    totalOrders: db.orders.length,
    totalUsers: db.users.length,
    pendingOrders,
    revenue
  });
});

router.get("/products", (_req, res) => {
  res.json(db.products);
});

router.post("/products", (req, res) => {
  const { name, brand, category, price, description, stock, image, specifications } = req.body;
  if (!name || !category || price === undefined || price === null || Number.isNaN(Number(price))) {
    res.status(400).json({ message: "Name, category and valid price are required" });
    return;
  }

  const product = {
    id: uuidv4(),
    name,
    brand: brand || "Generic",
    category,
    price: Number(price),
    description: description || "",
    stock: Number.isFinite(Number(stock)) ? Number(stock) : 0,
    image: image || "https://via.placeholder.com/600x400?text=MobileStore",
    features: req.body.features || [],
    rating: Number(req.body.rating || 4.0),
    featured: Boolean(req.body.featured),
    specifications: specifications || {
      ram: "N/A",
      storage: "N/A",
      battery: "N/A",
      display: "N/A",
      processor: "N/A"
    },
    createdAt: new Date().toISOString(),
    popularity: 0
  };

  db.products.unshift(product);
  saveDb();
  res.status(201).json(product);
});

router.put("/products/:id", (req, res) => {
  const product = db.products.find((item) => item.id === req.params.id);
  if (!product) {
    res.status(404).json({ message: "Product not found" });
    return;
  }

  Object.assign(product, req.body, {
    price: req.body.price !== undefined ? Number(req.body.price) : product.price,
    stock: req.body.stock !== undefined ? Number(req.body.stock) : product.stock
  });

  saveDb();

  res.json(product);
});

router.delete("/products/:id", (req, res) => {
  const index = db.products.findIndex((item) => item.id === req.params.id);
  if (index < 0) {
    res.status(404).json({ message: "Product not found" });
    return;
  }

  db.products.splice(index, 1);
  saveDb();
  res.status(204).send();
});

router.get("/orders", (_req, res) => {
  res.json(db.orders);
});

router.put("/orders/:orderId/status", (req, res) => {
  const { status } = req.body;
  const order = db.orders.find((entry) => entry.id === req.params.orderId);

  if (!order) {
    res.status(404).json({ message: "Order not found" });
    return;
  }

  order.status = status || order.status;
  saveDb();
  res.json(order);
});

export default router;