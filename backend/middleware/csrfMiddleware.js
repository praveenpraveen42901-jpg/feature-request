const ApiError = require('../utils/ApiError');

function getAllowedOrigins() {
  const origins = [];
  if (process.env.CLIENT_URL) {
    process.env.CLIENT_URL.split(',').forEach((o) => {
      const trimmed = o.trim();
      if (trimmed) origins.push(trimmed);
    });
  }
  if (process.env.NODE_ENV !== 'production') {
    origins.push('http://localhost:5173', 'http://127.0.0.1:5173');
  }
  return [...new Set(origins)];
}

function csrfAndOriginGuard(req, _res, next) {
  const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
  if (safeMethods.includes(req.method)) {
    return next();
  }

  const origin = req.headers.origin;
  const allowedOrigins = getAllowedOrigins();

  if (origin && !allowedOrigins.includes(origin)) {
    return next(new ApiError(403, 'INVALID_ORIGIN', 'Request origin is not allowed.'));
  }

  // Enforce double-submit CSRF token when cookie-based auth is active on browser or explicit CSRF header
  const hasSessionCookie = Boolean(req.cookies?.token);
  const csrfCookie = req.cookies?.ff_csrf;
  const csrfHeader = req.headers['x-csrf-token'];

  if (hasSessionCookie) {
    const isBrowserContext = Boolean(origin || req.headers.referer || req.headers['sec-fetch-site']);
    if (isBrowserContext || csrfHeader !== undefined) {
      if (!csrfCookie || !csrfHeader || csrfHeader !== csrfCookie) {
        return next(new ApiError(403, 'INVALID_CSRF_TOKEN', 'Invalid or missing CSRF token.'));
      }
    }
  }

  next();
}

module.exports = {
  getAllowedOrigins,
  csrfAndOriginGuard,
};
