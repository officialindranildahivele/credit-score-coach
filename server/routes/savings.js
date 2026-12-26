const express = require('express');
const auth = require('../middleware/auth');
const { getHomeLoan } = require('../lib/getHomeLoan');
const { estimateSavings } = require('../lib/savings');
const { track } = require('../lib/track');

const router = express.Router();

router.get('/', auth, async (req, res) => {
  const loan = await getHomeLoan(req.userId);
  if (!loan) return res.status(404).json({ error: 'Add your home loan details first' });
  track(req.userId, 'estimate_viewed');
  res.json(estimateSavings(loan));
});

module.exports = router;
