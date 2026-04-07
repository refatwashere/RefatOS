function createKey(req, scope) {
  const origin = req.ip || req.headers['x-forwarded-for'] || 'unknown';
  return `${scope}:${origin}`;
}

export function createRateLimit({ windowMs, max, scope }) {
  const requests = new Map();

  return function rateLimit(req, res, next) {
    const now = Date.now();
    const key = createKey(req, scope || req.path);
    const entry = requests.get(key);

    if (!entry || now > entry.resetAt) {
      requests.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (entry.count >= max) {
      return res.sendError(429, 'Too many requests. Please try again later.', 'RATE_LIMITED');
    }

    entry.count += 1;
    requests.set(key, entry);
    return next();
  };
}
