import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import db from "./db.js";
import { HttpError } from "./validation.js";

const SESSION_DAYS = 30;
const DUMMY_HASH = bcrypt.hashSync("dummy-password-for-timing", 10);

export function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password, passwordHash) {
  return bcrypt.compare(password, passwordHash || DUMMY_HASH);
}

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function createSession(userId) {
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(
    Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000
  ).toISOString();

  db.prepare(
    "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)"
  ).run(hashToken(token), userId, expiresAt);

  return token;
}

export function deleteSession(tokenHash) {
  db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(tokenHash);
}

export function authenticate(req, res, next) {
  const header = req.get("authorization") || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return next(new HttpError(401, "Please login to continue."));
  }

  const tokenHash = hashToken(token);
  const user = db
    .prepare(
      `SELECT users.* FROM sessions
       JOIN users ON users.id = sessions.user_id
       WHERE sessions.token_hash = ?
         AND sessions.expires_at > ?
         AND users.active = 1`
    )
    .get(tokenHash, new Date().toISOString());

  if (!user) {
    return next(new HttpError(401, "Your session has expired. Please login again."));
  }

  req.user = user;
  req.tokenHash = tokenHash;
  next();
}

function requireRole(role, message) {
  return [
    authenticate,
    (req, res, next) => {
      if (req.user.role !== role) {
        return next(new HttpError(403, message));
      }
      next();
    },
  ];
}

export const requireCustomer = requireRole(
  "customer",
  "Please login with a customer account to continue."
);

export const requireAdmin = requireRole(
  "admin",
  "Administrator access is required."
);
