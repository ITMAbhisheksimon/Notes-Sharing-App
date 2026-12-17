const Note = require('../models/note'), validate = require('../utils/validate');
const missing = res => res.status(404).json({ message: 'Note not found.' });

exports.list = (req, res) => res.json({ notes: Note.list(req.user.id, req.query) });
exports.get = (req, res) => {
  const note = Note.find(req.params.id, req.user.id);
  return note ? res.json({ note }) : missing(res);
};
exports.create = (req, res) => {
  const v = validate.note(req.body || {}, res);
  if (v) res.status(201).json({ note: Note.create(req.user.id, v) });
};
exports.update = (req, res) => {
  if (!Note.find(req.params.id, req.user.id)) return missing(res);
  const v = validate.note(req.body || {}, res);
  if (v) res.json({ note: Note.update(req.params.id, req.user.id, v) });
};
exports.remove = (req, res) =>
  Note.remove(req.params.id, req.user.id) ? res.json({ message: 'Note deleted.' }) : missing(res);
