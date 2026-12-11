import { Router } from "express";
import db from "../db.js";
import { contactRateLimit } from "../rateLimit.js";
import * as validate from "../validation.js";

const router = Router();

router.post("/", contactRateLimit(), (req, res) => {
  const { name, email, phone, message } = validate.contactMessage(req.body);

  db.prepare(
    "INSERT INTO contact_messages (name, email, phone, message) VALUES (?, ?, ?, ?)"
  ).run(name, email, phone, message);

  res.status(201).json({
    message: "Thank you for contacting Vana Sattvik. We will get back to you soon.",
  });
});

export default router;
