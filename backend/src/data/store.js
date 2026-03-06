import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { products as seedProducts } from "./products.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE_PATH = path.join(__dirname, "db.json");

function createDefaultDb() {
  return {
    users: [],
    products: JSON.parse(JSON.stringify(seedProducts)),
    orders: [],
    reviews: [],
    chats: []
  };
}

function normalizeDbShape(data) {
  return {
    users: Array.isArray(data?.users) ? data.users : [],
    products: Array.isArray(data?.products) && data.products.length > 0 ? data.products : JSON.parse(JSON.stringify(seedProducts)),
    orders: Array.isArray(data?.orders) ? data.orders : [],
    reviews: Array.isArray(data?.reviews) ? data.reviews : [],
    chats: Array.isArray(data?.chats) ? data.chats : []
  };
}

function loadDb() {
  if (!fs.existsSync(DB_FILE_PATH)) {
    const initial = createDefaultDb();
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }

  try {
    const fileContent = fs.readFileSync(DB_FILE_PATH, "utf8");
    const parsed = JSON.parse(fileContent);
    return normalizeDbShape(parsed);
  } catch (_error) {
    const fallback = createDefaultDb();
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(fallback, null, 2), "utf8");
    return fallback;
  }
}

export const db = loadDb();

export function saveDb() {
  fs.writeFileSync(DB_FILE_PATH, JSON.stringify(db, null, 2), "utf8");
}
