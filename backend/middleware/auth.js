const jwt = require('jsonwebtoken'), db = require('../config/db');
module.exports = (req, res, next) => {
  try {
    const { id } = jwt.verify((req.headers.authorization || '').replace(/^Bearer /, ''), process.env.JWT_SECRET);
    req.user = db.prepare('SELECT id,full_name,email,created_at FROM users WHERE id=?').get(id);
    if (!req.user) throw new Error();
  } catch {
    return res.status(401).json({ message: 'Please log in again.' });
  }
  next();
};
