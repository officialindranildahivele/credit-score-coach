const bcrypt = require('bcryptjs');
const express = require('express');
const pool = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();

// Deletes the account and everything that belongs to it (ON DELETE CASCADE does the rest).
router.delete('/', auth, async (req, res) => {
  const { password } = req.body || {};
  const { rows } = await pool.query('SELECT password_hash FROM users WHERE id = $1', [req.userId]);
  if (!rows[0]) return res.status(401).json({ error: 'Please log in again' });

  // Ask for the password again, so a phone left unlocked is not enough.
  // 403, not 401: they are logged in, they just may not do this yet.
  if (typeof password !== 'string' || !(await bcrypt.compare(password, rows[0].password_hash))) {
    return res.status(403).json({ error: 'That password is not correct' });
  }

  await pool.query('DELETE FROM users WHERE id = $1', [req.userId]);
  res.json({ ok: true });
});

module.exports = router;
