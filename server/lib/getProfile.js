const pool = require('../db');

// Database names on the left, the names the API uses on the right.
const COLUMNS = `
  card_limit::float8   AS "cardLimit",
  card_balance::float8 AS "cardBalance",
  late_payments_12m    AS "latePayments12m",
  applications_6m      AS "applications6m",
  oldest_account_years AS "oldestAccountYears",
  bill_due_day         AS "billDueDay",
  has_credit_card      AS "hasCreditCard",
  has_home_loan        AS "hasHomeLoan",
  has_other_loan       AS "hasOtherLoan"`;

// Returns the user's profile, or undefined if they have not filled it in yet.
async function getProfile(userId) {
  const { rows } = await pool.query(
    `SELECT ${COLUMNS} FROM credit_profiles WHERE user_id = $1`,
    [userId]
  );
  return rows[0];
}

module.exports = { COLUMNS, getProfile };
