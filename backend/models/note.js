const db = require('../config/db');
const SORT = { recent: 'created_at DESC, id DESC', oldest: 'created_at ASC, id ASC', alpha: 'title COLLATE NOCASE ASC' };

exports.list = (userId, { q, category, sort }) => {
  let sql = 'SELECT * FROM notes WHERE user_id = ?';
  const args = [userId];
  if (q) {
    const like = '%' + String(q).replace(/[\\%_]/g, '\\$&') + '%';
    sql += ` AND (${['title', 'subject', 'description', 'category'].map(c => `${c} LIKE ? ESCAPE '\\'`).join(' OR ')})`;
    args.push(like, like, like, like);
  }
  if (category) { sql += ' AND category = ?'; args.push(String(category)); }
  return db.prepare(`${sql} ORDER BY ${Object.hasOwn(SORT, sort) ? SORT[sort] : SORT.recent}`).all(...args);
};
exports.find = (id, userId) => db.prepare('SELECT * FROM notes WHERE id = ? AND user_id = ?').get(id, userId);
exports.create = (userId, n) => {
  const now = new Date().toISOString();
  const r = db.prepare('INSERT INTO notes (user_id,title,subject,description,content,category,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?)')
    .run(userId, n.title, n.subject, n.description, n.content, n.category, now, now);
  return exports.find(r.lastInsertRowid, userId);
};
exports.update = (id, userId, n) => {
  db.prepare('UPDATE notes SET title=?,subject=?,description=?,content=?,category=?,updated_at=? WHERE id=? AND user_id=?')
    .run(n.title, n.subject, n.description, n.content, n.category, new Date().toISOString(), id, userId);
  return exports.find(id, userId);
};
exports.remove = (id, userId) => db.prepare('DELETE FROM notes WHERE id=? AND user_id=?').run(id, userId).changes;
