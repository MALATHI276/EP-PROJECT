import crypto from "node:crypto";

export const OTP_TTL_MINUTES = 10;
export const OTP_MAX_ATTEMPTS = 5;

export function generateOtp() {
  return crypto.randomInt(0, 1000000).toString().padStart(6, "0");
}

export function hashOtp(otp) {
  return crypto.createHash("sha256").update(String(otp)).digest("hex");
}

// Holds the most recently generated OTP so tests and local development can
// retrieve it. In production this must be replaced with a real email/SMS
// provider — see sendOtp below.
export const lastSentOtp = { email: null, otp: null };

// Delivers the OTP to the account's email address.
// TODO(production): send via SMTP (e.g. nodemailer with SMTP_HOST/SMTP_PORT/
// SMTP_USER/SMTP_PASS env vars) or an SMS gateway for phone delivery.
// Until then the OTP is written to the server console.
export function sendOtp(email, otp) {
  lastSentOtp.email = email;
  lastSentOtp.otp = otp;
  console.log(`[Vana Sattvik] Password reset OTP for ${email}: ${otp}`);
}
