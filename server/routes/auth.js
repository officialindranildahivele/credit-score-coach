const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { rateLimit } = require('express-rate-limit');
const pool = require('../db');
const { createDemoAccount } = require('../lib/demo');
const { checkPassword } = require('../lib/password');
const { track } = require('../lib/track');

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 10,                // 10 wrong tries per IP address
  skipSuccessfulRequests: true,
  message: { error: 'Too many attempts. Try again in 15 minutes.' },
});

// Stops a script from creating thousands of accounts.
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  limit: 20,
  message: { error: 'Too many new accounts from here. Try again in an hour.' },
});

// Every demo makes a new account too.
const demoLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 30,
  message: { error: 'Too many demos from here. Try again in an hour.' },
});

// Compared against when the email does not exist, so both cases take the same time
// and nobody can find out which emails have an account.
const NO_USER_HASH = bcrypt.hashSync('no such user', 10);

const newToken = (userId) => jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '1d' });
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

router.post('/register', registerLimiter, async (req, res) => {
  const { name, email, password } = req.body || {};
  if (typeof name !== 'string' || !name.trim() || name.length > 100) {
    return res.status(400).json({ error: 'Name is required' });
  }
  if (typeof email !== 'string' || !isEmail(email.trim())) {
    return res.status(400).json({ error: 'Enter a valid email' });
  }
  const problem = checkPassword(password);
  if (problem) return res.status(400).json({ error: problem });

  const hash = await bcrypt.hash(password, 10);
  try {
    const { rows } = await pool.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3) RETURNING id, name, email`,
      [name.trim(), email.trim().toLowerCase(), hash]
    );
    track(rows[0].id, 'signed_up');
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === '23505') { // PostgreSQL: unique value already exists
      return res.status(400).json({ error: 'Email already registered' });
    }
    throw err;
  }
});

router.post('/login', loginLimiter, async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const { rows } = await pool.query(
    'SELECT id, password_hash FROM users WHERE email = $1',
    [email.trim().toLowerCase()]
  );
  const user = rows[0];
  const correct = await bcrypt.compare(password, user ? user.password_hash : NO_USER_HASH);
  if (!user || !correct) {
    return res.status(401).json({ error: 'Wrong email or password' });
  }

  res.json({ token: newToken(user.id) });
});

// "Try the demo": a made-up account, ready to look around. No name, email or password needed.
router.post('/demo', demoLimiter, async (req, res) => {
  const userId = await createDemoAccount();
  track(userId, 'demo_started');
  res.status(201).json({ token: newToken(userId) });
});

module.exports = router;
