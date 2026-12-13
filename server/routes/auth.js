import { Router } from "express";
import db from "../db.js";
import {
  authenticate,
  createSession,
  deleteSession,
  hashPassword,
  verifyPassword,
} from "../auth.js";
import { loginRateLimit, rateLimit } from "../rateLimit.js";
import {
  OTP_MAX_ATTEMPTS,
  OTP_TTL_MINUTES,
  generateOtp,
  hashOtp,
  sendOtp,
} from "../otpDelivery.js";
import { toUser } from "../serializers.js";
import * as validate from "../validation.js";
import { HttpError } from "../validation.js";

const router = Router();
const limitLogins = loginRateLimit();
const limitOtpRequests = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  countStatus: 200,
  message: "Too many password reset requests.",
});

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

function requestRole(body) {
  return body.role === "admin" ? "admin" : "customer";
}

router.post("/forgot-password", limitOtpRequests, (req, res) => {
  const email = validate.email(req.body.email);
  const role = requestRole(req.body);
  const user = findUser(email, role);

  if (user && user.active === 1) {
    const otp = generateOtp();
    const expiresAt = new Date(
      Date.now() + OTP_TTL_MINUTES * 60 * 1000
    ).toISOString();

    db.prepare("DELETE FROM password_resets WHERE user_id = ?").run(user.id);
    db.prepare(
      "INSERT INTO password_resets (user_id, otp_hash, expires_at) VALUES (?, ?, ?)"
    ).run(user.id, hashOtp(otp), expiresAt);

    sendOtp(user.email, otp);

    // Development helper: when OTP_ECHO=1 the code is returned in the
    // response so the flow can be tested without a real email/SMS provider.
    // Never enable this in production.
    if (process.env.OTP_ECHO === "1") {
      return res.json({
        message:
          "If an account exists for this email, a password reset code has been sent.",
        devOtp: otp,
      });
    }
  }

  res.json({
    message:
      "If an account exists for this email, a password reset code has been sent.",
  });
});

router.post("/reset-password", async (req, res) => {
  const email = validate.email(req.body.email);
  const role = requestRole(req.body);
  const otp = String(req.body.otp || "").trim();
  const password = validate.password(req.body.password);

  if (
    req.body.confirmPassword !== undefined &&
    req.body.confirmPassword !== req.body.password
  ) {
    throw new HttpError(400, "Passwords do not match.");
  }

  const user = findUser(email, role);
  const reset = user
    ? db
        .prepare(
          "SELECT * FROM password_resets WHERE user_id = ? ORDER BY id DESC LIMIT 1"
        )
        .get(user.id)
    : null;

  if (
    !reset ||
    reset.attempts >= OTP_MAX_ATTEMPTS ||
    reset.expires_at <= new Date().toISOString()
  ) {
    throw new HttpError(
      400,
      "This reset code is invalid or has expired. Please request a new one."
    );
  }

  if (hashOtp(otp) !== reset.otp_hash) {
    db.prepare("UPDATE password_resets SET attempts = attempts + 1 WHERE id = ?").run(
      reset.id
    );
    throw new HttpError(400, "Incorrect reset code. Please try again.");
  }

  const passwordHash = await hashPassword(password);

  db.transaction(() => {
    db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(
      passwordHash,
      user.id
    );
    db.prepare("DELETE FROM password_resets WHERE user_id = ?").run(user.id);
    db.prepare("DELETE FROM sessions WHERE user_id = ?").run(user.id);
  })();

  res.json({ message: "Password updated successfully. Please login." });
});

router.get("/me", authenticate, (req, res) => {
  res.json({ user: toUser(req.user) });
});

router.post("/logout", authenticate, (req, res) => {
  deleteSession(req.tokenHash);
  res.json({ message: "Logged out." });
});

export default router;
