const express = require('express');
const pool = require('../db');
const auth = require('../middleware/auth');
const { getCheckins } = require('../lib/getProgress');
const { track } = require('../lib/track');

const router = express.Router();
router.use(auth);

router.get('/', async (req, res) => {
  res.json(await getCheckins(req.userId));
});

// One score a month. Sending it again in the same month replaces it.
router.post('/', async (req, res) => {
  const { score } = req.body || {};
  if (!Number.isInteger(score) || score < 300 || score > 900) {
    return res.status(400).json({ error: 'Your score must be a whole number from 300 to 900' });
  }

  const updated = await pool.query(
    `UPDATE score_checkins SET score = $2, checked_on = CURRENT_DATE
     WHERE user_id = $1 AND checked_on >= date_trunc('month', CURRENT_DATE)`,
    [req.userId, score]
  );
  if (updated.rowCount === 0) {
    await pool.query(
      `INSERT INTO score_checkins (user_id, score, checked_on) VALUES ($1, $2, CURRENT_DATE)
       ON CONFLICT (user_id, checked_on) DO UPDATE SET score = EXCLUDED.score`,
      [req.userId, score]
    );
  }
  track(req.userId, 'score_added'); // that a score was added, never the score itself
  res.status(201).json({ score });
});

module.exports = router;
