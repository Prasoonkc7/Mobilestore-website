import express from "express";
import { v4 as uuidv4 } from "uuid";
import { db, saveDb } from "../data/store.js";
import { requireAdmin, requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.use(requireAuth, requireAdmin);

function normalizeSpecifications(input = {}) {
  return {
    model: input.model || "N/A",
    ram: input.ram || "N/A",
    storage: input.storage || "N/A",
    camera: input.camera || "N/A",
    battery: input.battery || "N/A",
    display: input.display || "N/A",
    processor: input.processor || "N/A"
  };
}

function normalizeFeatures(input) {
  if (!Array.isArray(input)) return [];
  return input
    .map((item) => String(item).trim())
    .filter(Boolean)
    .slice(0, 20);
}

function normalizeProductPayload(body, existingProduct = null) {
  const nextName = body.name !== undefined ? String(body.name).trim() : existingProduct?.name;
  const nextCategory = body.category !== undefined ? String(body.category).trim() : existingProduct?.category;
  const nextPrice = body.price !== undefined ? Number(body.price) : Number(existingProduct?.price);
  const nextStock = body.stock !== undefined ? Number(body.stock) : Number(existingProduct?.stock ?? 0);
  const nextRating = body.rating !== undefined ? Number(body.rating) : Number(existingProduct?.rating ?? 4.2);

  if (!nextName) return { error: "Name is required" };
  if (!nextCategory) return { error: "Category is required" };
  if (!Number.isFinite(nextPrice) || nextPrice < 0) return { error: "Valid non-negative price is required" };
  if (!Number.isFinite(nextStock) || nextStock < 0) return { error: "Valid non-negative stock is required" };
  if (!Number.isFinite(nextRating) || nextRating < 0 || nextRating > 5) {
    return { error: "Rating must be between 0 and 5" };
  }

  const nextProduct = {
    ...(existingProduct || {}),
    name: nextName,
    brand:
      body.brand !== undefined
        ? String(body.brand).trim() || "Generic"
        : existingProduct?.brand || "Generic",
    category: nextCategory,
    price: nextPrice,
    description:
      body.description !== undefined
        ? String(body.description).trim()
        : existingProduct?.description || "",
    stock: nextStock,
    image:
      body.image !== undefined
        ? String(body.image).trim() || "https://via.placeholder.com/600x400?text=MobileStore"
        : existingProduct?.image || "https://via.placeholder.com/600x400?text=MobileStore",
    features:
      body.features !== undefined
        ? normalizeFeatures(body.features)
        : normalizeFeatures(existingProduct?.features || []),
    rating: Number(nextRating.toFixed(1)),
    featured: body.featured !== undefined ? Boolean(body.featured) : Boolean(existingProduct?.featured),
    accessoryType:
      body.accessoryType !== undefined
        ? String(body.accessoryType).trim()
        : existingProduct?.accessoryType || "",
    specifications:
      body.specifications !== undefined
        ? normalizeSpecifications(body.specifications)
        : normalizeSpecifications(existingProduct?.specifications || {}),
    popularity:
      body.popularity !== undefined && Number.isFinite(Number(body.popularity))
        ? Number(body.popularity)
        : Number(existingProduct?.popularity || 0)
  };

  if (!nextProduct.description) {
    nextProduct.description = `${nextProduct.brand} ${nextProduct.name} with reliable performance and warranty support.`;
  }

  if (nextProduct.category !== "accessory") {
    nextProduct.accessoryType = "";
  }

  return { value: nextProduct };
}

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
  const parsed = normalizeProductPayload(req.body);
  if (parsed.error) {
    res.status(400).json({ message: parsed.error });
    return;
  }

  const product = {
    ...parsed.value,
    id: uuidv4(),
    createdAt: new Date().toISOString(),
    popularity: parsed.value.popularity || 0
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

  const parsed = normalizeProductPayload(req.body, product);
  if (parsed.error) {
    res.status(400).json({ message: parsed.error });
    return;
  }

  Object.assign(product, parsed.value);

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