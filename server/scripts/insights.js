// Answers three product questions from the database.
//   npm run insights              real people only
//   npm run insights -- --demo    the made-up demo people only
require('dotenv').config();
const pool = require('../db');
const { COLUMNS } = require('../lib/getProfile');
const { countWeakFactors } = require('../lib/insights');
const { buildReport } = require('../lib/report');

// Real and made-up people are never counted together.
const demo = process.argv.includes('--demo');

// LAG gives the number of people in the step before, so we can see where they stop.
const FUNNEL = `
  WITH steps AS (
    SELECT e.name, COUNT(DISTINCT e.user_id) AS people
    FROM events e
    JOIN users u ON u.id = e.user_id
    WHERE (u.email LIKE '%@demo.example') = $1
      AND e.name IN ('signed_up', 'profile_saved', 'report_viewed', 'step_done', 'expert_clicked')
    GROUP BY e.name
  )
  SELECT name AS step,
         people::int,
         ROUND(100.0 * people / LAG(people) OVER (ORDER BY people DESC))::int AS "% of step before"
  FROM steps
  ORDER BY people DESC`;

// The North Star: people who finished at least one step that month.
const NORTH_STAR = `
  SELECT to_char(e.created_at, 'YYYY-MM') AS month,
         COUNT(DISTINCT e.user_id)::int AS people
  FROM events e
  JOIN users u ON u.id = e.user_id
  WHERE (u.email LIKE '%@demo.example') = $1
    AND e.name = 'step_done'
  GROUP BY month
  ORDER BY month`;

const PROFILES = `
  SELECT ${COLUMNS}
  FROM credit_profiles p
  JOIN users u ON u.id = p.user_id
  WHERE (u.email LIKE '%@demo.example') = $1`;

async function main() {
  const [funnel, northStar, profiles] = await Promise.all(
    [FUNNEL, NORTH_STAR, PROFILES].map((sql) => pool.query(sql, [demo]))
  );

  // The rating rules live in one place, so the app and the insights can never disagree.
  const counts = countWeakFactors(profiles.rows.map(buildReport));
  const weakFactors = Object.entries(counts)
    .map(([factor, people]) => ({ factor, people }))
    .sort((a, b) => b.people - a.people);

  console.log(demo ? 'MADE-UP DEMO PEOPLE, not real users' : 'Real people (demo accounts left out)');
  console.log('\n1. Where do people stop?');
  console.table(funnel.rows);
  console.log('\n2. How many people finish at least one step each month? (North Star)');
  console.table(northStar.rows);
  console.log(`\n3. What needs work most often? (${profiles.rows.length} people with a profile)`);
  console.table(weakFactors);
}

main()
  .catch((err) => { console.error(err.message); process.exitCode = 1; })
  .finally(() => pool.end());
