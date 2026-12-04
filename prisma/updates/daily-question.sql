-- Additive, repeatable migration; no existing poll or vote data is rewritten.
BEGIN;
ALTER TABLE "Poll" ADD COLUMN IF NOT EXISTS "dailyStartsAt" TIMESTAMP(3);
ALTER TABLE "Poll" ADD COLUMN IF NOT EXISTS "dailyEndsAt" TIMESTAMP(3);
CREATE INDEX IF NOT EXISTS "Poll_dailyStartsAt_dailyEndsAt_idx" ON "Poll" ("dailyStartsAt", "dailyEndsAt");
COMMIT;
