const pool = require('../db');
const { buildActions } = require('./actions');
const { getProfile } = require('./getProfile');

// The user's plan, with the steps they have finished marked as done.
// Returns null if they have no profile yet.
async function getPlan(userId) {
  const profile = await getProfile(userId);
  if (!profile) return null;

  const { rows } = await pool.query(
    "SELECT code, title FROM actions WHERE user_id = $1 AND status = 'done'",
    [userId]
  );
  // Compare the title too: finishing "Pay ₹1,00,000" does not finish a new "Pay ₹40,000".
  const isDone = (a) => rows.some((r) => r.code === a.code && r.title === a.title);
  return buildActions(profile).map((a) => ({ ...a, status: isDone(a) ? 'done' : 'todo' }));
}

module.exports = { getPlan };
