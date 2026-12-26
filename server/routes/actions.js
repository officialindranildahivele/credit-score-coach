const express = require('express');
const pool = require('../db');
const auth = require('../middleware/auth');
const { getPlan } = require('../lib/getPlan');
const { track } = require('../lib/track');

const router = express.Router();
router.use(auth);

// The plan is worked out fresh from the profile, so it can never be out of date.
// The database only remembers what the user has done.
router.get('/', async (req, res) => {
  const plan = await getPlan(req.userId);
  if (!plan) return res.status(404).json({ error: 'Fill in your credit profile first' });
  res.json(plan);
});

router.patch('/:code', async (req, res) => {
  const { status } = req.body || {};
  if (status !== 'todo' && status !== 'done') {
    return res.status(400).json({ error: 'Status must be todo or done' });
  }

  const plan = await getPlan(req.userId);
  const action = plan && plan.find((a) => a.code === req.params.code);
  if (!action) return res.status(404).json({ error: 'That action is not in your plan' });

  const completedAt = status === 'done' ? new Date() : null;
  await pool.query(
    `INSERT INTO actions (user_id, code, title, impact, status, completed_at)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (user_id, code) DO UPDATE SET
       title = EXCLUDED.title,
       impact = EXCLUDED.impact,
       status = EXCLUDED.status,
       completed_at = EXCLUDED.completed_at`,
    [req.userId, action.code, action.title, action.impact, status, completedAt]
  );
  if (status === 'done') track(req.userId, 'step_done');
  res.json({ ...action, status });
});

module.exports = router;
