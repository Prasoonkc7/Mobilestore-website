import rateLimit from "express-rate-limit";
import helmet from "helmet";

const loginPaths = new Set(["/api/auth/login", "/api/auth/admin/login"]);

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many requests, please try again later." },
  // Let dedicated login limiters handle auth endpoints to reduce false lockouts.
  skip: (req) => loginPaths.has(req.path)
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many auth attempts, try later." }
});

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { message: "Too many login attempts, try again later." }
});

export const adminLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  // Separate admin attempts by username to avoid shared-IP lockouts.
  keyGenerator: (req) => `${req.ip}-admin-${String(req.body?.username || "").trim().toLowerCase()}`,
  message: { message: "Too many admin login attempts, try again later." }
});

export const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many registration requests, please try later." }
});

export function sanitizeInput(value) {
  if (typeof value !== "string") return value;
  return value.replace(/[<>]/g, "").trim();
}

export function sanitizationMiddleware(req, _res, next) {
  if (req.body && typeof req.body === "object") {
    req.body = deepSanitize(req.body);
  }
  next();
}

function deepSanitize(input) {
  if (Array.isArray(input)) {
    return input.map((item) => deepSanitize(item));
  }

  if (input && typeof input === "object") {
    return Object.fromEntries(
      Object.entries(input).map(([key, value]) => [key, deepSanitize(value)])
    );
  }

  return sanitizeInput(input);
}

export const helmetMiddleware = helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
});
