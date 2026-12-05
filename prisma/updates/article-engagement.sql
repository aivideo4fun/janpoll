-- Additive migration: creates engagement tables; no existing content or votes altered.
BEGIN;
CREATE TABLE IF NOT EXISTS "ArticleReader" (
 "articleId" TEXT NOT NULL REFERENCES "Article"("id") ON DELETE CASCADE ON UPDATE CASCADE,
 "browserId" VARCHAR(64) NOT NULL,
 "viewed" BOOLEAN NOT NULL DEFAULT false,
 "liked" BOOLEAN NOT NULL DEFAULT false,
 PRIMARY KEY ("articleId","browserId")
);
CREATE INDEX IF NOT EXISTS "ArticleReader_articleId_viewed_idx" ON "ArticleReader"("articleId","viewed");
CREATE INDEX IF NOT EXISTS "ArticleReader_articleId_liked_idx" ON "ArticleReader"("articleId","liked");
CREATE TABLE IF NOT EXISTS "ArticleComment" (
 "id" TEXT PRIMARY KEY,
 "articleId" TEXT NOT NULL REFERENCES "Article"("id") ON DELETE CASCADE ON UPDATE CASCADE,
 "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
 "body" VARCHAR(1000) NOT NULL,
 "approved" BOOLEAN NOT NULL DEFAULT false,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 "minuteBucket" INTEGER NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS "ArticleComment_userId_minuteBucket_key" ON "ArticleComment"("userId","minuteBucket");
CREATE INDEX IF NOT EXISTS "ArticleComment_articleId_approved_createdAt_idx" ON "ArticleComment"("articleId","approved","createdAt");
CREATE INDEX IF NOT EXISTS "ArticleComment_approved_createdAt_idx" ON "ArticleComment"("approved","createdAt");
COMMIT;
