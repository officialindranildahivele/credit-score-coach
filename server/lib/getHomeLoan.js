const pool = require('../db');

const COLUMNS = `
  outstanding::float8 AS "outstanding",
  annual_rate::float8 AS "annualRate",
  years_left          AS "yearsLeft"`;

async function getHomeLoan(userId) {
  const { rows } = await pool.query(
    `SELECT ${COLUMNS} FROM home_loans WHERE user_id = $1`,
    [userId]
  );
  return rows[0];
}

module.exports = { COLUMNS, getHomeLoan };
