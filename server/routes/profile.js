const express = require('express');
const pool = require('../db');
const auth = require('../middleware/auth');
const { COLUMNS, getProfile } = require('../lib/getProfile');
const { track } = require('../lib/track');

const router = express.Router();
router.use(auth); // every route below needs a login

const isAmount = (v) => v == null || (Number.isFinite(v) && v >= 0 && v < 1e10);
const isCount = (v) => Number.isInteger(v) && v >= 0 && v <= 100;

router.get('/', async (req, res) => {
  const profile = await getProfile(req.userId);
  if (!profile) return res.status(404).json({ error: 'No profile yet' });
  res.json(profile);
});

router.put('/', async (req, res) => {
  const p = req.body || {};
  const late = p.latePayments12m ?? 0;
  const apps = p.applications6m ?? 0;
  const age = p.oldestAccountYears ?? null;
  const dueDay = p.billDueDay ?? null;

  if (!isAmount(p.cardLimit) || !isAmount(p.cardBalance)) {
    return res.status(400).json({ error: 'Card amounts must be 0 or more' });
  }
  if (!isCount(late) || !isCount(apps) || (age !== null && !isCount(age))) {
    return res.status(400).json({ error: 'Counts must be whole numbers, 0 or more' });
  }
  if (dueDay !== null && !(Number.isInteger(dueDay) && dueDay >= 1 && dueDay <= 31)) {
    return res.status(400).json({ error: 'The bill date must be a day from 1 to 31' });
  }

  const { rows } = await pool.query(
    `INSERT INTO credit_profiles
       (user_id, card_limit, card_balance, late_payments_12m, applications_6m,
        oldest_account_years, has_credit_card, has_home_loan, has_other_loan, bill_due_day)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     ON CONFLICT (user_id) DO UPDATE SET
       card_limit = EXCLUDED.card_limit,
       card_balance = EXCLUDED.card_balance,
       late_payments_12m = EXCLUDED.late_payments_12m,
       applications_6m = EXCLUDED.applications_6m,
       oldest_account_years = EXCLUDED.oldest_account_years,
       has_credit_card = EXCLUDED.has_credit_card,
       has_home_loan = EXCLUDED.has_home_loan,
       has_other_loan = EXCLUDED.has_other_loan,
       bill_due_day = EXCLUDED.bill_due_day,
       updated_at = NOW()
     RETURNING ${COLUMNS}`,
    [req.userId, p.cardLimit ?? null, p.cardBalance ?? null, late, apps, age,
     p.hasCreditCard === true, p.hasHomeLoan === true, p.hasOtherLoan === true, dueDay]
  );
  track(req.userId, 'profile_saved');
  res.json(rows[0]);
});

module.exports = router;
