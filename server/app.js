const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const pool = require('./db');

// The whole app, without starting it. index.js starts it, and the API tests use it directly.
const app = express();
const live = process.env.NODE_ENV === 'production';

// When the app is live, Render puts 3 proxies in front of it. This makes req.ip the visitor, not a proxy.
if (live) app.set('trust proxy', 3);
app.use(helmet());                        // safer browser settings, and hides that we use Express
// On a laptop, the pages come from Vite, on another port. Live, everything has one address,
// so no other website is allowed in.
if (!live) app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json({ limit: '10kb' })); // our biggest request is much smaller than this

app.get('/api/health', async (req, res) => {
  try {
    const { rows } = await pool.query("SELECT current_setting('TimeZone') AS zone");
    res.json({ ok: true, db: 'connected', timeZone: rows[0].zone });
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

app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// Live, this app also sends the React pages. On a laptop, Vite does that.
if (live) {
  const pages = path.join(__dirname, '../client/dist');
  app.use(express.static(pages));
  // Every other address is a screen inside the React app, like /report or /plan.
  app.get('/{*screen}', (req, res) => res.sendFile('index.html', { root: pages }));
}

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

module.exports = app;
