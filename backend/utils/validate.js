const CATEGORIES = ['Computer Science', 'Programming', 'Mathematics', 'Database', 'Other'];
const text = v => (typeof v === 'string' ? v.trim() : '');

function check(res, errors) {
  if (!Object.keys(errors).length) return true;
  res.status(400).json({ message: 'Please fix the highlighted fields.', errors });
  return false;
}
exports.register = (body, res) => {
  const v = { fullName: text(body.fullName), email: text(body.email).toLowerCase(),
    password: typeof body.password === 'string' ? body.password : '' };
  const e = {};
  if (!v.fullName) e.fullName = 'Full name is required.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) e.email = 'Enter a valid email address.';
  if (v.password.length < 8 || Buffer.byteLength(v.password) > 72) e.password = 'Use 8 to 72 characters.';
  if (body.confirmPassword !== body.password) e.confirmPassword = 'Passwords do not match.';
  return check(res, e) && v;
};
exports.note = (body, res) => {
  const v = {}, e = {};
  for (const k of ['title', 'subject', 'description', 'content']) {
    v[k] = text(body[k]);
    if (!v[k]) e[k] = `${k[0].toUpperCase() + k.slice(1)} is required.`;
  }
  v.category = CATEGORIES.includes(body.category) ? body.category : '';
  if (!v.category) e.category = 'Choose a category.';
  return check(res, e) && v;
};
