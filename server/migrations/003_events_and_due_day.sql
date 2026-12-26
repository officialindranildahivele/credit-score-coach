-- What people do in the app, so we can see where they stop.
-- Only who and what: never amounts, scores or emails.
CREATE TABLE events (
  id         BIGSERIAL PRIMARY KEY,
  user_id    INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name       VARCHAR(40) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX events_name_idx ON events(name, user_id);

-- The day of the month the main card bill is due, for reminders. Optional.
ALTER TABLE credit_profiles
  ADD COLUMN bill_due_day SMALLINT CHECK (bill_due_day BETWEEN 1 AND 31);
