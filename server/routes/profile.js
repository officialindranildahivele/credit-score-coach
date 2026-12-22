const express = require('express');
const pool = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth); // every route below needs a login

const COLUMNS = `
  card_limit::float8   AS "cardLimit",
  card_balance::float8 AS "cardBalance",
  late_payments_12m    AS "latePayments12m",
  applications_6m      AS "applications6m",
  oldest_account_years AS "oldestAccountYears",
  has_credit_card      AS "hasCreditCard",
  has_home_loan        AS "hasHomeLoan",
  has_other_loan       AS "hasOtherLoan"`;

const isAmount = (v) => v == null || (Number.isFinite(v) && v >= 0 && v < 1e10);
const isCount = (v) => Number.isInteger(v) && v >= 0 && v <= 100;

router.get('/', async (req, res) => {
  const { rows } = await pool.query(
    `SELECT ${COLUMNS} FROM credit_profiles WHERE user_id = $1`,
    [req.userId]
  );
  if (!rows[0]) return res.status(404).json({ error: 'No profile yet' });
  res.json(rows[0]);
});

router.put('/', async (req, res) => {
  const p = req.body || {};
  const late = p.latePayments12m ?? 0;
  const apps = p.applications6m ?? 0;
  const age = p.oldestAccountYears ?? null;

  if (!isAmount(p.cardLimit) || !isAmount(p.cardBalance)) {
    return res.status(400).json({ error: 'Card amounts must be 0 or more' });
  }
  if (!isCount(late) || !isCount(apps) || (age !== null && !isCount(age))) {
    return res.status(400).json({ error: 'Counts must be whole numbers, 0 or more' });
  }

  const { rows } = await pool.query(
    `INSERT INTO credit_profiles
       (user_id, card_limit, card_balance, late_payments_12m, applications_6m,
        oldest_account_years, has_credit_card, has_home_loan, has_other_loan)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     ON CONFLICT (user_id) DO UPDATE SET
       card_limit = EXCLUDED.card_limit,
       card_balance = EXCLUDED.card_balance,
       late_payments_12m = EXCLUDED.late_payments_12m,
       applications_6m = EXCLUDED.applications_6m,
       oldest_account_years = EXCLUDED.oldest_account_years,
       has_credit_card = EXCLUDED.has_credit_card,
       has_home_loan = EXCLUDED.has_home_loan,
       has_other_loan = EXCLUDED.has_other_loan,
       updated_at = NOW()
     RETURNING ${COLUMNS}`,
    [req.userId, p.cardLimit ?? null, p.cardBalance ?? null, late, apps, age,
     p.hasCreditCard === true, p.hasHomeLoan === true, p.hasOtherLoan === true]
  );
  res.json(rows[0]);
});

module.exports = router;
