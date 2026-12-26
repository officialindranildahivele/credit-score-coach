const express = require('express');
const auth = require('../middleware/auth');
const { getProfile } = require('../lib/getProfile');
const { getCheckins } = require('../lib/getProgress');
const { buildReminders, todayInIndia } = require('../lib/reminders');
const { buildReport } = require('../lib/report');
const { track } = require('../lib/track');

const router = express.Router();

router.get('/', auth, async (req, res) => {
  const [profile, checkins] = await Promise.all([getProfile(req.userId), getCheckins(req.userId)]);
  if (!profile) return res.status(404).json({ error: 'Fill in your credit profile first' });

  track(req.userId, 'report_viewed');
  const checkinDue = !checkins.some((c) => c.isThisMonth);
  res.json({
    factors: buildReport(profile),
    reminders: buildReminders(profile, checkinDue, todayInIndia()),
  });
});

module.exports = router;
