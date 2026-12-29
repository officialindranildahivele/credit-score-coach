const { randomUUID } = require('crypto');
const pool = require('../db');
const { buildActions } = require('./actions');

// Priya is made up: a home loan, one late payment, and a credit card that is 80% used.
const PRIYA = {
  cardLimit: 200000, cardBalance: 160000, latePayments12m: 1, applications6m: 2,
  oldestAccountYears: 6, hasCreditCard: true, hasHomeLoan: true, hasOtherLoan: false,
};

// Fills an account with Priya's details. db is one open connection, so this can be part of a transaction.
async function addPriya(db, userId) {
  await db.query(
    `INSERT INTO credit_profiles
       (user_id, card_limit, card_balance, late_payments_12m, applications_6m,
        oldest_account_years, has_credit_card, has_home_loan, has_other_loan, bill_due_day)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 18)`,
    [userId, PRIYA.cardLimit, PRIYA.cardBalance, PRIYA.latePayments12m, PRIYA.applications6m,
     PRIYA.oldestAccountYears, PRIYA.hasCreditCard, PRIYA.hasHomeLoan, PRIYA.hasOtherLoan]
  );
  await db.query(
    'INSERT INTO home_loans (user_id, outstanding, annual_rate, years_left) VALUES ($1, 4000000, 9, 15)',
    [userId]
  );

  // She has already finished the first step of her plan.
  const [step] = buildActions(PRIYA);
  await db.query(
    `INSERT INTO actions (user_id, code, title, impact, status, completed_at)
     VALUES ($1, $2, $3, $4, 'done', NOW() - INTERVAL '60 days')`,
    [userId, step.code, step.title, step.impact]
  );

  // Two older scores. This month's is left empty, so it can be added live in a demo.
  await db.query(
    `INSERT INTO score_checkins (user_id, score, checked_on) VALUES
       ($1, 700, date_trunc('month', CURRENT_DATE) - INTERVAL '2 months' + INTERVAL '4 days'),
       ($1, 706, date_trunc('month', CURRENT_DATE) - INTERVAL '1 month' + INTERVAL '4 days')`,
    [userId]
  );
}

// "Try the demo" gives every visitor their own copy of Priya,
// so nobody can change what the next visitor sees.
async function createDemoAccount() {
  const db = await pool.connect();
  try {
    await db.query('BEGIN'); // everything below is saved together, or not at all
    await db.query(
      `DELETE FROM users WHERE email LIKE '%@visitor.example' AND created_at < NOW() - INTERVAL '30 days'`
    );
    const { rows } = await db.query(
      `INSERT INTO users (name, email, password_hash) VALUES ('Priya', $1, 'cannot log in') RETURNING id`,
      [`${randomUUID()}@visitor.example`]
    );
    await addPriya(db, rows[0].id);
    await db.query('COMMIT');
    return rows[0].id;
  } catch (err) {
    await db.query('ROLLBACK'); // one step failed, so undo the steps before it
    throw err;
  } finally {
    db.release(); // give the connection back, whatever happened
  }
}

module.exports = { addPriya, createDemoAccount };
