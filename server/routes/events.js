const express = require('express');
const auth = require('../middleware/auth');
const { track } = require('../lib/track');

const router = express.Router();

// Only things the server cannot see for itself. Everything else is tracked where it happens.
const ALLOWED = ['expert_clicked'];

router.post('/', auth, (req, res) => {
  const { name } = req.body || {};
  if (!ALLOWED.includes(name)) return res.status(400).json({ error: 'Unknown event' });
  track(req.userId, name);
  res.status(202).json({ ok: true });
});

module.exports = router;
