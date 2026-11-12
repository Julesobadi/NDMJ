// middleware/auth.mjs
import xss from 'xss';

export function sanitizeInput(value) {
  if (typeof value !== 'string') return value;
  return xss(value);
}

export function sanitizeBody(req, res, next) {
  if (req.body && typeof req.body === 'object') {
    for (const key of Object.keys(req.body)) {
      if (typeof req.body[key] === 'string') {
        req.body[key] = xss(req.body[key]);
      }
    }
  }
  next();
}

export default function authGuard(req, res, next) {
  if (!['POST','PUT','DELETE'].includes(req.method)) return next();

  // Check req.session.user
  if (req.session && req.session.user) return next();

  res.status(401).json({ error: "You're not logged in." });
}