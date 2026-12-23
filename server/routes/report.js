const express = require('express');
const auth = require('../middleware/auth');
const { getProfile } = require('../lib/getProfile');
const { buildReport } = require('../lib/report');

const router = express.Router();

router.get('/', auth, async (req, res) => {
  const profile = await getProfile(req.userId);
  if (!profile) return res.status(404).json({ error: 'Fill in your credit profile first' });
  res.json({ factors: buildReport(profile) });
});

module.exports = router;
