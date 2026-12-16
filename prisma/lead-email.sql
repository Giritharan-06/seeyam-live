CREATE TABLE IF NOT EXISTS lead_mail (
  id text PRIMARY KEY,
  kind text NOT NULL,
  payload jsonb,
  state text NOT NULL DEFAULT 'pending',
  attempts integer NOT NULL DEFAULT 0,
  "availableAt" timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "createdAt" timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "firstAttempt" timestamp(3),
  "sentAt" timestamp(3),
  failure text,
  "providerId" text
);
CREATE INDEX IF NOT EXISTS "lead_mail_state_availableAt_idx" ON lead_mail (state, "availableAt");
