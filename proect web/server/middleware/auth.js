const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'prizma_secret_key_2026';

function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      return res.status(401).json({ error: 'Требуется авторизация' });
    }

    const token = authHeader.split(' ')[1]; // Bearer TOKEN
    
    if (!token) {
      return res.status(401).json({ error: 'Токен не предоставлен' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // { user_id, email, role }
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Неверный токен' });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Недостаточно прав' });
    }
    next();
  };
}

module.exports = { authMiddleware, requireRole, JWT_SECRET };
