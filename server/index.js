require('dotenv').config();
const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true, db: 'connected' });
  } catch {
    res.status(500).json({ ok: false, error: 'database not reachable' });
  }
});

app.use('/api/auth', require('./routes/auth'));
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
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
