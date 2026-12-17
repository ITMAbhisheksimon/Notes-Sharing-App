require('dotenv').config({ path: __dirname + '/.env', quiet: true });
if (!process.env.JWT_SECRET) { console.error('JWT_SECRET missing. Run: npm run setup'); process.exit(1); }
const express = require('express'), cors = require('cors');
const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json({ limit: '200kb' }));
app.use('/api', require('./routes'));
app.use((req, res) => res.status(404).json({ message: 'Not found.' }));
app.use(require('./middleware/error'));
const port = process.env.PORT || 5000;
app.listen(port, '0.0.0.0', () => console.log(`API running on port ${port}`));
