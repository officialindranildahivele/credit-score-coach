const pool = require('../db');

// Remembers that something happened: who and what, never amounts or scores.
// Nothing waits for it, and a failure is only logged, so it cannot slow down or break the app.
function track(userId, name) {
  pool
    .query('INSERT INTO events (user_id, name) VALUES ($1, $2)', [userId, name])
    .catch((err) => console.error('Could not save the event', name, err.message));
}

module.exports = { track };
