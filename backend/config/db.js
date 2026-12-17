const fs = require('fs'), path = require('path');
const { DatabaseSync } = require('node:sqlite');
const file = path.resolve(__dirname, '..', process.env.DB_FILE || 'database/notes.db');
fs.mkdirSync(path.dirname(file), { recursive: true });
const db = new DatabaseSync(file);
db.exec('PRAGMA foreign_keys = ON;');
db.exec(fs.readFileSync(path.join(__dirname, '../database/schema.sql'), 'utf8'));
module.exports = db;
