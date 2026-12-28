require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const pool = require('./db');

// Stop now if a setting is missing, instead of failing later in front of a user.
for (const name of ['DATABASE_URL', 'JWT_SECRET']) {
  if (!process.env[name]) {
    console.error(`${name} is missing. Add it to server/.env`);
    process.exit(1);
  }
}

const app = express();
// When the app is live, a proxy sits in front of it. This makes req.ip the visitor, not the proxy.
if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);
app.use(helmet());                        // safer browser settings, and hides that we use Express
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' })); // only our own website
app.use(express.json({ limit: '10kb' })); // our biggest request is much smaller than this

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true, db: 'connected' });
  } catch {
    res.status(500).json({ ok: false, error: 'database not reachable' });
  }
});

// Enough for any real person, but it slows down a script.
app.use('/api', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 500,
  message: { error: 'Too many requests. Try again in a few minutes.' },
}));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/me', require('./routes/me'));
app.use('/api/profile', require('./routes/profile'));
app.use('/api/report', require('./routes/report'));
app.use('/api/actions', require('./routes/actions'));
app.use('/api/home-loan', require('./routes/homeLoan'));
app.use('/api/savings', require('./routes/savings'));
app.use('/api/progress', require('./routes/progress'));
app.use('/api/checkins', require('./routes/checkins'));
app.use('/api/events', require('./routes/events'));

app.use((req, res) => res.status(404).json({ error: 'Not found' }));

// central error handler: must be last and must have 4 parameters
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'That is too much data' });
  }
  // The token is still valid, but its account has been deleted.
  if (err.code === '23503') {
    return res.status(401).json({ error: 'Please log in again' });
  }
  // Log where it broke, never the whole error: database errors can contain someone's details.
  console.error(req.method, req.path, err.stack);
  res.status(500).json({ error: 'Something went wrong' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
