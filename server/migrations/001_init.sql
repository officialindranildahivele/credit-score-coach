CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE credit_profiles (
  id                   SERIAL PRIMARY KEY,
  user_id              INT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  card_limit           NUMERIC(12,2) CHECK (card_limit >= 0),
  card_balance         NUMERIC(12,2) CHECK (card_balance >= 0),
  late_payments_12m    SMALLINT NOT NULL DEFAULT 0 CHECK (late_payments_12m >= 0),
  applications_6m      SMALLINT NOT NULL DEFAULT 0 CHECK (applications_6m >= 0),
  oldest_account_years SMALLINT CHECK (oldest_account_years >= 0),
  has_credit_card      BOOLEAN NOT NULL DEFAULT FALSE,
  has_home_loan        BOOLEAN NOT NULL DEFAULT FALSE,
  has_other_loan       BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE home_loans (
  id          SERIAL PRIMARY KEY,
  user_id     INT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  outstanding NUMERIC(14,2) NOT NULL CHECK (outstanding > 0),
  annual_rate NUMERIC(5,2)  NOT NULL CHECK (annual_rate > 0 AND annual_rate < 30),
  years_left  SMALLINT      NOT NULL CHECK (years_left BETWEEN 1 AND 40)
);

CREATE TABLE actions (
  id           SERIAL PRIMARY KEY,
  user_id      INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  code         VARCHAR(50)  NOT NULL,
  title        VARCHAR(200) NOT NULL,
  impact       VARCHAR(10)  NOT NULL CHECK (impact IN ('high', 'medium', 'low')),
  status       VARCHAR(12)  NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'done')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);
CREATE INDEX actions_user_idx ON actions(user_id);

CREATE TABLE score_checkins (
  id         SERIAL PRIMARY KEY,
  user_id    INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  score      SMALLINT NOT NULL CHECK (score BETWEEN 300 AND 900),
  checked_on DATE NOT NULL,
  UNIQUE (user_id, checked_on)
);