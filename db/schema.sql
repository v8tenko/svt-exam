CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS tasks (
  "id"         uuid         PRIMARY KEY DEFAULT gen_random_uuid(),
  "ownerLogin" varchar(64)  NOT NULL,
  "title"      varchar(200) NOT NULL CHECK (char_length("title") BETWEEN 1 AND 200),
  "done"       boolean      NOT NULL DEFAULT false,
  "runId"      varchar(64)  NOT NULL CHECK ("runId" ~ '^[A-Za-z0-9_-]{1,64}$'),
  "createdAt"  timestamptz  NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS tasks_owner_run_idx
  ON tasks ("ownerLogin", "runId", "createdAt");
