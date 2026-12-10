const FIFTEEN_MINUTES = 15 * 60 * 1000;

// Counts responses matching `countStatus` per client IP and blocks further
// requests once the limit is reached, until the window expires.
export function rateLimit({ windowMs, max, countStatus, message }) {
  const attempts = new Map();

  return (req, res, next) => {
    const now = Date.now();

    if (attempts.size > 10000) {
      for (const [key, entry] of attempts) {
        if (entry.resetAt <= now) attempts.delete(key);
      }
    }

    let entry = attempts.get(req.ip);

    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      attempts.set(req.ip, entry);
    }

    if (entry.count >= max) {
      const retryAfterSeconds = Math.ceil((entry.resetAt - now) / 1000);
      res.set("Retry-After", String(retryAfterSeconds));
      res.status(429).json({
        error: `${message} Please try again in ${Math.ceil(
          retryAfterSeconds / 60
        )} minute(s).`,
      });
      return;
    }

    res.on("finish", () => {
      if (res.statusCode === countStatus) entry.count += 1;
    });

    next();
  };
}

export function loginRateLimit({
  windowMs = FIFTEEN_MINUTES,
  max = Number(process.env.LOGIN_RATE_LIMIT_MAX) || 10,
} = {}) {
  return rateLimit({
    windowMs,
    max,
    countStatus: 401,
    message: "Too many failed login attempts.",
  });
}

export function contactRateLimit({
  windowMs = FIFTEEN_MINUTES,
  max = Number(process.env.CONTACT_RATE_LIMIT_MAX) || 5,
} = {}) {
  return rateLimit({
    windowMs,
    max,
    countStatus: 201,
    message: "Too many messages sent.",
  });
}
