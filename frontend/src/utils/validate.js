export function validate(kind, v) {
  const e = {};
  const need = (k, label) => { if (!v[k]?.trim()) e[k] = `${label} is required.`; };
  if (kind === 'note') {
    need('title', 'Title'); need('subject', 'Subject'); need('description', 'Description'); need('content', 'Content');
    need('category', 'Category');
    return e;
  }
  need('email', 'Email'); need('password', 'Password');
  if (kind === 'register') {
    need('fullName', 'Full name'); need('confirmPassword', 'Confirmation');
    if (v.email?.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) e.email = 'Enter a valid email address.';
    if (v.password && v.password.length < 8) e.password = 'Use at least 8 characters.';
    if (v.confirmPassword && v.confirmPassword !== v.password) e.confirmPassword = 'Passwords do not match.';
  }
  return e;
}
