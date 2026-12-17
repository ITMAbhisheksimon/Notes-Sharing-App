const bcrypt = require('bcryptjs'), jwt = require('jsonwebtoken');
const db = require('../config/db'), validate = require('../utils/validate');
const session = u => ({
  token: jwt.sign({ id: u.id }, process.env.JWT_SECRET, { expiresIn: '7d' }),
  user: { id: u.id, full_name: u.full_name, email: u.email, created_at: u.created_at },
});
const byEmail = email => db.prepare('SELECT * FROM users WHERE email = ?').get(email);

exports.register = async (req, res) => {
  const v = validate.register(req.body || {}, res);
  if (!v) return;
  const hash = await bcrypt.hash(v.password, 10);
  const taken = () => res.status(409).json({ message: 'This email is already registered.', errors: { email: 'Email already registered.' } });
  if (byEmail(v.email)) return taken();
  db.prepare('INSERT INTO users (full_name,email,password_hash,created_at) VALUES (?,?,?,?)')
    .run(v.fullName, v.email, hash, new Date().toISOString());
  res.status(201).json(session(byEmail(v.email)));
};
exports.login = async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password)
    return res.status(400).json({ message: 'Email and password are required.' });
  const u = byEmail(email.trim().toLowerCase());
  if (!u || !(await bcrypt.compare(password, u.password_hash)))
    return res.status(401).json({ message: 'Incorrect email or password.' });
  res.json(session(u));
};
exports.profile = (req, res) => res.json({ user: req.user });
