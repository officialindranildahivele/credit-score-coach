const express = require('express');
const pool = require('../db');
const auth = require('../middleware/auth');
const { COLUMNS, getHomeLoan } = require('../lib/getHomeLoan');

const router = express.Router();
router.use(auth);

router.get('/', async (req, res) => {
  const loan = await getHomeLoan(req.userId);
  if (!loan) return res.status(404).json({ error: 'No home loan yet' });
  res.json(loan);
});

router.put('/', async (req, res) => {
  const { outstanding, annualRate, yearsLeft } = req.body || {};
  if (!Number.isFinite(outstanding) || outstanding <= 0 || outstanding >= 1e11) {
    return res.status(400).json({ error: 'Enter the amount you still owe' });
  }
  if (!Number.isFinite(annualRate) || annualRate < 1 || annualRate >= 30) {
    return res.status(400).json({ error: 'Enter your yearly interest rate, for example 8.5' });
  }
  if (!Number.isInteger(yearsLeft) || yearsLeft < 1 || yearsLeft > 40) {
    return res.status(400).json({ error: 'Years left must be a whole number from 1 to 40' });
  }

  const { rows } = await pool.query(
    `INSERT INTO home_loans (user_id, outstanding, annual_rate, years_left)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (user_id) DO UPDATE SET
       outstanding = EXCLUDED.outstanding,
       annual_rate = EXCLUDED.annual_rate,
       years_left = EXCLUDED.years_left
     RETURNING ${COLUMNS}`,
    [req.userId, outstanding, annualRate, yearsLeft]
  );
  res.json(rows[0]);
});

module.exports = router;
