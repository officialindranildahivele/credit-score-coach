require('dotenv').config();

// Stop now if a setting is missing, instead of failing later in front of a user.
for (const name of ['DATABASE_URL', 'JWT_SECRET']) {
  if (!process.env[name]) {
    console.error(`${name} is missing. Add it to server/.env, or to the settings on Render`);
    process.exit(1);
  }
}

const app = require('./app');

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
