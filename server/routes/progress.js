const express = require('express');
const auth = require('../middleware/auth');
const { getPlan } = require('../lib/getPlan');
const { getCheckins, getFinished } = require('../lib/getProgress');
const { scoreChange } = require('../lib/progress');

const router = express.Router();

router.get('/', auth, async (req, res) => {
  // These three do not depend on each other, so ask for them at the same time.
  const [plan, finished, checkins] = await Promise.all([
    getPlan(req.userId),
    getFinished(req.userId),
    getCheckins(req.userId),
  ]);
  if (!plan) return res.status(404).json({ error: 'Fill in your credit profile first' });

  res.json({
    plan,
    finished,
    checkins,
    scoreChange: scoreChange(checkins),
    checkinDue: !checkins.some((c) => c.isThisMonth),
  });
});

module.exports = router;
