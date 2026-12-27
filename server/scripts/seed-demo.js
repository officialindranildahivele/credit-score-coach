// Adds 40 made-up people, so there is something to show in a demo and in the insights.
// Their emails all end in @demo.example, so they never mix with real people.
//   npm run seed                add them, or start them again
//   npm run seed -- --remove    remove them
require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('../db');
const { buildActions } = require('../lib/actions');

const PEOPLE = 40;
// How many of the 40 get as far as each step.
const REACH = { profile: 28, report: 25, step: 9, expert: 4 };

// Simple lists instead of random numbers, so everyone gets the same demo every time.
const LATE = [1, 0, 0, 2, 0, 1, 0, 0, 3, 0];
const USAGE = [0.8, 0.2, 0.65, 0.4, 0.9, 0.3, 0.55, 0.1, 0.7, 0.45]; // share of the card limit
const APPLICATIONS = [2, 0, 1, 4, 0, 1, 2, 0, 5, 1];
const YEARS = [6, 1, 3, 8, 2, 0, 5, 4, 1, 10];

// Person 0 is Priya, the account to log in with during a demo.
const PRIYA = { late: 1, limit: 200000, balance: 160000, applications: 2, years: 6, homeLoan: true, otherLoan: false };

function makeProfile(i) {
  if (i === 0) return PRIYA;
  const limit = 50000 * (1 + (i % 6));
  return {
    late: LATE[i % 10],
    limit,
    balance: Math.round(limit * USAGE[(i * 3) % 10]),
    applications: APPLICATIONS[(i * 7) % 10],
    years: YEARS[(i * 9) % 10],
    homeLoan: i % 2 === 0,
    otherLoan: i % 3 === 0,
  };
}

async function addPerson(db, i, password) {
  const order = (i * 17) % PEOPLE; // mixes people up, so those who finish did not all join first
  const joined = 70 - i * 1.5;     // days ago
  const event = (userId, name, daysAgo) =>
    db.query(
      `INSERT INTO events (user_id, name, created_at) VALUES ($1, $2, NOW() - $3 * INTERVAL '1 day')`,
      [userId, name, daysAgo]
    );

  const { rows } = await db.query(
    `INSERT INTO users (name, email, password_hash, created_at)
     VALUES ($1, $2, $3, NOW() - $4 * INTERVAL '1 day') RETURNING id`,
    [i === 0 ? 'Priya' : `Person ${i}`, i === 0 ? 'priya@demo.example' : `person${i}@demo.example`,
      i === 0 ? password : 'cannot log in', joined]
  );
  const id = rows[0].id;
  await event(id, 'signed_up', joined);
  if (order >= REACH.profile) return;

  const p = makeProfile(i);
  await db.query(
    `INSERT INTO credit_profiles
       (user_id, card_limit, card_balance, late_payments_12m, applications_6m,
        oldest_account_years, has_credit_card, has_home_loan, has_other_loan, bill_due_day)
     VALUES ($1, $2, $3, $4, $5, $6, TRUE, $7, $8, 18)`,
    [id, p.limit, p.balance, p.late, p.applications, p.years, p.homeLoan, p.otherLoan]
  );
  await event(id, 'profile_saved', joined);
  if (order >= REACH.report) return;

  await event(id, 'report_viewed', joined);
  if (order >= REACH.step) return;

  // The first few steps of their own plan, one every 10 days.
  const plan = buildActions({
    cardLimit: p.limit, cardBalance: p.balance, latePayments12m: p.late, applications6m: p.applications,
    oldestAccountYears: p.years, hasCreditCard: true, hasHomeLoan: p.homeLoan, hasOtherLoan: p.otherLoan,
  });
  const finished = i === 0 ? 1 : 1 + (i % 3);
  for (const [n, action] of plan.slice(0, finished).entries()) {
    const daysAgo = Math.max(1, joined - 10 * (n + 1));
    await db.query(
      `INSERT INTO actions (user_id, code, title, impact, status, completed_at)
       VALUES ($1, $2, $3, $4, 'done', NOW() - $5 * INTERVAL '1 day')`,
      [id, action.code, action.title, action.impact, daysAgo]
    );
    await event(id, 'step_done', daysAgo);
  }
  if (order < REACH.expert) await event(id, 'expert_clicked', 1);

  if (i === 0) {
    await db.query('INSERT INTO home_loans (user_id, outstanding, annual_rate, years_left) VALUES ($1, 4000000, 9, 15)', [id]);
    // Two older scores. This month's is left empty, so you can add it live in the demo.
    await db.query(
      `INSERT INTO score_checkins (user_id, score, checked_on) VALUES
         ($1, 700, date_trunc('month', CURRENT_DATE) - INTERVAL '2 months' + INTERVAL '4 days'),
         ($1, 706, date_trunc('month', CURRENT_DATE) - INTERVAL '1 month' + INTERVAL '4 days')`,
      [id]
    );
  }
}

async function main() {
  const db = await pool.connect();
  try {
    await db.query('BEGIN'); // all 40 or none
    const removed = await db.query("DELETE FROM users WHERE email LIKE '%@demo.example'");
    if (process.argv.includes('--remove')) {
      console.log(`Removed ${removed.rowCount} demo people. Real accounts were not touched.`);
    } else {
      const password = await bcrypt.hash('priya12345', 10);
      for (let i = 0; i < PEOPLE; i++) await addPerson(db, i, password);
      console.log(`Added ${PEOPLE} demo people. Log in as priya@demo.example with priya12345.`);
    }
    await db.query('COMMIT');
  } catch (err) {
    await db.query('ROLLBACK');
    throw err;
  } finally {
    db.release();
  }
}

main()
  .catch((err) => { console.error('Nothing was changed:', err.message); process.exitCode = 1; })
  .finally(() => pool.end());
