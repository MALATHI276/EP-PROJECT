import { Router } from "express";
import db from "../db.js";
import {
  authenticate,
  createSession,
  deleteSession,
  hashPassword,
  verifyPassword,
} from "../auth.js";
import { loginRateLimit } from "../rateLimit.js";
import { toUser } from "../serializers.js";
import * as validate from "../validation.js";
import { HttpError } from "../validation.js";

const router = Router();
const limitLogins = loginRateLimit();

const ADMIN_INVITATION_CODE = process.env.ADMIN_INVITATION_CODE || "VANA123";

function findUser(email, role) {
  return db
    .prepare("SELECT * FROM users WHERE email = ? AND role = ?")
    .get(email, role);
}

async function registerUser(body, role) {
  const fullName = validate.requiredText(body.fullName, "Full name", 100);
  const email = validate.email(body.email);
  const phone = validate.phone(body.phone);
  const password = validate.password(body.password);

  if (
    body.confirmPassword !== undefined &&
    body.confirmPassword !== body.password
  ) {
    throw new HttpError(400, "Passwords do not match.");
  }

  if (findUser(email, role)) {
    throw new HttpError(
      409,
      role === "admin"
        ? "An administrator account with this email already exists."
        : "An account with this email already exists."
    );
  }

  const passwordHash = await hashPassword(password);

  db.prepare(
    `INSERT INTO users (role, full_name, email, phone, password_hash)
     VALUES (?, ?, ?, ?, ?)`
  ).run(role, fullName, email, phone, passwordHash);
}

async function loginUser(body, role) {
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !password) {
    throw new HttpError(400, "Email address and password are required.");
  }

  const user = findUser(email, role);
  const passwordMatches = await verifyPassword(password, user?.password_hash);

  if (!user || !passwordMatches || user.active !== 1) {
    throw new HttpError(
      401,
      role === "admin"
        ? "Invalid administrator credentials."
        : "Invalid email or password. Please register first."
    );
  }

  return { token: createSession(user.id), user: toUser(user) };
}

router.post("/register", async (req, res) => {
  await registerUser(req.body, "customer");
  res.status(201).json({ message: "Registration successful! Please login." });
});

router.post("/login", limitLogins, async (req, res) => {
  res.json(await loginUser(req.body, "customer"));
});

router.post("/admin/register", async (req, res) => {
  if (String(req.body.adminCode || "").trim() !== ADMIN_INVITATION_CODE) {
    throw new HttpError(403, "Invalid admin invitation code. Registration denied.");
  }

  await registerUser(req.body, "admin");
  res
    .status(201)
    .json({ message: "Administrator registration successful! Please login." });
});

router.post("/admin/login", limitLogins, async (req, res) => {
  res.json(await loginUser(req.body, "admin"));
});

router.get("/me", authenticate, (req, res) => {
  res.json({ user: toUser(req.user) });
});

router.post("/logout", authenticate, (req, res) => {
  deleteSession(req.tokenHash);
  res.json({ message: "Logged out." });
});

export default router;
