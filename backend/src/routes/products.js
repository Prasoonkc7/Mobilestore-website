import express from "express";
import { db, saveDb } from "../data/store.js";

const router = express.Router();

router.get("/", (req, res) => {
  const {
    category,
    brand,
    minPrice,
    maxPrice,
    feature,
    featured,
    ram,
    storage,
    battery,
    accessoryType,
    search,
    sort,
    page = 1,
    limit = 12
  } = req.query;

  let filtered = db.products.filter((product) => {
    const categoryMatch = !category || product.category === category;
    const brandMatch = !brand || product.brand.toLowerCase() === brand.toLowerCase();
    const minPriceMatch = !minPrice || product.price >= Number(minPrice);
    const maxPriceMatch = !maxPrice || product.price <= Number(maxPrice);
    const featureMatch = !feature || product.features.includes(feature);
    const featuredMatch = !featured || String(product.featured) === featured;
    const ramMatch = !ram || (product.specifications?.ram || "").toLowerCase().includes(String(ram).toLowerCase());
    const storageMatch = !storage || (product.specifications?.storage || "").toLowerCase().includes(String(storage).toLowerCase());
    const batteryMatch = !battery || (product.specifications?.battery || "").toLowerCase().includes(String(battery).toLowerCase());
    const accessoryTypeMatch =
      !accessoryType ||
      (product.category === "accessory" && product.accessoryType === accessoryType);
    const searchTerm = String(search || "").toLowerCase();
    const searchMatch =
      !search ||
      product.name.toLowerCase().includes(searchTerm) ||
      (product.description || "").toLowerCase().includes(searchTerm) ||
      product.brand.toLowerCase().includes(searchTerm);

    return (
      categoryMatch &&
      brandMatch &&
      minPriceMatch &&
      maxPriceMatch &&
      featureMatch &&
      featuredMatch &&
      ramMatch &&
      storageMatch &&
      batteryMatch &&
      accessoryTypeMatch &&
      searchMatch
    );
  });

  if (sort === "price_asc") filtered.sort((a, b) => a.price - b.price);
  if (sort === "price_desc") filtered.sort((a, b) => b.price - a.price);
  if (sort === "newest") {
    filtered.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }
  if (sort === "popular") filtered.sort((a, b) => (b.popularity || 0) - (a.popularity || 0));

  const pageNumber = Math.max(1, Number(page));
  const pageLimit = Math.max(1, Number(limit));
  const total = filtered.length;
  const startIndex = (pageNumber - 1) * pageLimit;
  const paginated = filtered.slice(startIndex, startIndex + pageLimit);

  res.json({
    items: paginated,
    total,
    page: pageNumber,
    limit: pageLimit,
    totalPages: Math.ceil(total / pageLimit)
  });
});

router.get("/:id", (req, res) => {
  const product = db.products.find((item) => item.id === req.params.id);

  if (!product) {
    res.status(404).json({ message: "Product not found" });
    return;
  }

  const reviews = db.reviews.filter((review) => review.productId === product.id);
  const rating = reviews.length
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : product.rating || 4.2;

  res.json({ ...product, reviews, rating: Number(rating.toFixed(1)) });
});

router.post("/:id/reviews", (req, res) => {
  const product = db.products.find((item) => item.id === req.params.id);
  if (!product) {
    res.status(404).json({ message: "Product not found" });
    return;
  }

  const { name, comment, rating } = req.body;
  if (!name || !comment || !rating) {
    res.status(400).json({ message: "Name, comment, and rating are required" });
    return;
  }

  const review = {
    id: `${product.id}-${Date.now()}`,
    productId: product.id,
    name,
    comment,
    rating: Number(rating),
    createdAt: new Date().toISOString()
  };
  db.reviews.unshift(review);
  saveDb();
  res.status(201).json(review);
});

export default router;