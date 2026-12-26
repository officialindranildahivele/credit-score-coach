const pool = require('../db');

// Everything the user has ever finished, newest first.
// It stays here even after the step leaves their plan.
async function getFinished(userId) {
  const { rows } = await pool.query(
    `SELECT code, title, completed_at::date::text AS "completedOn"
     FROM actions WHERE user_id = $1 AND status = 'done'
     ORDER BY completed_at DESC`,
    [userId]
  );
  return rows;
}

// The user's own monthly scores, oldest first.
async function getCheckins(userId) {
  const { rows } = await pool.query(
    `SELECT score, checked_on::text AS "checkedOn",
            checked_on >= date_trunc('month', CURRENT_DATE) AS "isThisMonth"
     FROM score_checkins WHERE user_id = $1
     ORDER BY checked_on`,
    [userId]
  );
  return rows;
}

module.exports = { getFinished, getCheckins };
