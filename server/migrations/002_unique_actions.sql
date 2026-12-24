-- One row per user per action, so marking the same action done twice
-- updates that row instead of adding another.
ALTER TABLE actions ADD CONSTRAINT actions_user_code_key UNIQUE (user_id, code);
