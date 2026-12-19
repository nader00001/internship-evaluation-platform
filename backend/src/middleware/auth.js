const jwt = require('jsonwebtoken');
const config = require('../config');

/** Rejects the request with 401 unless it carries a valid admin JWT. */
function requireAdmin(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Authentification requise' });
  }

  try {
    req.admin = jwt.verify(token, config.jwt.secret);
    return next();
  } catch {
    return res.status(401).json({ message: 'Session expirée ou invalide' });
  }
}

module.exports = { requireAdmin };
