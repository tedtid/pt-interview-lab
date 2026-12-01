-- CreateEnum
CREATE TYPE "Role" AS ENUM ('USER', 'ADMIN');

-- CreateEnum
CREATE TYPE "UserStatus" AS ENUM ('ACTIVE', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "Tier" AS ENUM ('S', 'A', 'B');

-- CreateEnum
CREATE TYPE "PassageVisibility" AS ENUM ('PRIVATE', 'SHARED', 'HIDDEN');

-- CreateEnum
CREATE TYPE "PassageSource" AS ENUM ('SCRIPT', 'USER');

-- CreateEnum
CREATE TYPE "PracticeType" AS ENUM ('PT', 'ESSAY');

-- CreateEnum
CREATE TYPE "PracticeMode" AS ENUM ('REAL', 'PRACTICE');

-- CreateEnum
CREATE TYPE "PracticeStatus" AS ENUM ('CREATED', 'ANSWERING', 'EVALUATED', 'FOLLOW_UP', 'COMPLETED', 'ABANDONED');

-- CreateEnum
CREATE TYPE "TurnRole" AS ENUM ('INTERVIEWER', 'USER');

-- CreateEnum
CREATE TYPE "AssistKind" AS ENUM ('HINT', 'RECOMMEND');

-- CreateEnum
CREATE TYPE "EvaluationKind" AS ENUM ('PT_ANSWER', 'SUMMARY');

-- CreateEnum
CREATE TYPE "LlmCallType" AS ENUM ('PASSAGE_GENERATE', 'PT_EVALUATE', 'PT_FOLLOW_UP', 'ESSAY_QUESTION', 'HINT', 'RECOMMEND', 'SUMMARY');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "nickname" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'USER',
    "status" "UserStatus" NOT NULL DEFAULT 'ACTIVE',
    "consented_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_login_at" TIMESTAMP(3),

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "auth_sessions" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "auth_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "keywords" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "tier" "Tier" NOT NULL,
    "related_keywords" TEXT[],
    "social_issues" TEXT[],
    "sort_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "keywords_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "keyword_cards" (
    "id" TEXT NOT NULL,
    "keyword_id" TEXT NOT NULL,
    "content" JSONB NOT NULL,
    "reviewed" BOOLEAN NOT NULL DEFAULT false,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "keyword_cards_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "keyword_notes" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "keyword_id" TEXT NOT NULL,
    "memo" TEXT NOT NULL DEFAULT '',
    "studied" BOOLEAN NOT NULL DEFAULT false,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "keyword_notes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "passages" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "question_sheet" JSONB NOT NULL,
    "source" "PassageSource" NOT NULL,
    "visibility" "PassageVisibility" NOT NULL,
    "owner_id" TEXT,
    "reviewed" BOOLEAN NOT NULL DEFAULT false,
    "prompt_version" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "passages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "passage_keywords" (
    "passage_id" TEXT NOT NULL,
    "keyword_id" TEXT NOT NULL,

    CONSTRAINT "passage_keywords_pkey" PRIMARY KEY ("passage_id","keyword_id")
);

-- CreateTable
CREATE TABLE "essays" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "question" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "essays_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "practice_sessions" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "type" "PracticeType" NOT NULL,
    "mode" "PracticeMode" NOT NULL,
    "status" "PracticeStatus" NOT NULL DEFAULT 'CREATED',
    "passage_id" TEXT,
    "candidate_passage_ids" TEXT[],
    "essay_id" TEXT,
    "essay_snapshot" JSONB,
    "draft_answer" TEXT,
    "choice_deadline" TIMESTAMP(3),
    "answer_deadline" TIMESTAMP(3),
    "total_score" INTEGER,
    "used_hint" BOOLEAN NOT NULL DEFAULT false,
    "used_recommend" BOOLEAN NOT NULL DEFAULT false,
    "started_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "ended_at" TIMESTAMP(3),

    CONSTRAINT "practice_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "turns" (
    "id" TEXT NOT NULL,
    "session_id" TEXT NOT NULL,
    "order" INTEGER NOT NULL,
    "role" "TurnRole" NOT NULL,
    "content" TEXT NOT NULL,
    "feedback" JSONB,
    "stage" TEXT,
    "prompt_version" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "turns_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "assists" (
    "id" TEXT NOT NULL,
    "session_id" TEXT NOT NULL,
    "turn_id" TEXT,
    "kind" "AssistKind" NOT NULL,
    "content" TEXT NOT NULL,
    "prompt_version" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "assists_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "evaluations" (
    "id" TEXT NOT NULL,
    "session_id" TEXT NOT NULL,
    "kind" "EvaluationKind" NOT NULL,
    "scores" JSONB,
    "total_score" INTEGER,
    "strengths" TEXT[],
    "improvements" TEXT[],
    "expected_questions" TEXT[],
    "fact_issues" TEXT[],
    "summary" TEXT NOT NULL,
    "prompt_version" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "evaluations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "usage_logs" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "call_type" "LlmCallType" NOT NULL,
    "model" TEXT NOT NULL,
    "input_tokens" INTEGER,
    "output_tokens" INTEGER,
    "success" BOOLEAN NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "usage_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_nickname_key" ON "users"("nickname");

-- CreateIndex
CREATE INDEX "auth_sessions_user_id_idx" ON "auth_sessions"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "keyword_cards_keyword_id_key" ON "keyword_cards"("keyword_id");

-- CreateIndex
CREATE UNIQUE INDEX "keyword_notes_user_id_keyword_id_key" ON "keyword_notes"("user_id", "keyword_id");

-- CreateIndex
CREATE INDEX "passages_visibility_idx" ON "passages"("visibility");

-- CreateIndex
CREATE INDEX "passages_owner_id_idx" ON "passages"("owner_id");

-- CreateIndex
CREATE INDEX "passage_keywords_keyword_id_idx" ON "passage_keywords"("keyword_id");

-- CreateIndex
CREATE INDEX "essays_user_id_idx" ON "essays"("user_id");

-- CreateIndex
CREATE INDEX "practice_sessions_user_id_started_at_idx" ON "practice_sessions"("user_id", "started_at");

-- CreateIndex
CREATE INDEX "practice_sessions_user_id_status_idx" ON "practice_sessions"("user_id", "status");

-- CreateIndex
CREATE UNIQUE INDEX "turns_session_id_order_key" ON "turns"("session_id", "order");

-- CreateIndex
CREATE INDEX "assists_session_id_idx" ON "assists"("session_id");

-- CreateIndex
CREATE INDEX "evaluations_session_id_idx" ON "evaluations"("session_id");

-- CreateIndex
CREATE INDEX "usage_logs_user_id_created_at_idx" ON "usage_logs"("user_id", "created_at");

-- AddForeignKey
ALTER TABLE "auth_sessions" ADD CONSTRAINT "auth_sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "keyword_cards" ADD CONSTRAINT "keyword_cards_keyword_id_fkey" FOREIGN KEY ("keyword_id") REFERENCES "keywords"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "keyword_notes" ADD CONSTRAINT "keyword_notes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "keyword_notes" ADD CONSTRAINT "keyword_notes_keyword_id_fkey" FOREIGN KEY ("keyword_id") REFERENCES "keywords"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "passages" ADD CONSTRAINT "passages_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "passage_keywords" ADD CONSTRAINT "passage_keywords_passage_id_fkey" FOREIGN KEY ("passage_id") REFERENCES "passages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "passage_keywords" ADD CONSTRAINT "passage_keywords_keyword_id_fkey" FOREIGN KEY ("keyword_id") REFERENCES "keywords"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "essays" ADD CONSTRAINT "essays_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "practice_sessions" ADD CONSTRAINT "practice_sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "practice_sessions" ADD CONSTRAINT "practice_sessions_passage_id_fkey" FOREIGN KEY ("passage_id") REFERENCES "passages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "practice_sessions" ADD CONSTRAINT "practice_sessions_essay_id_fkey" FOREIGN KEY ("essay_id") REFERENCES "essays"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "turns" ADD CONSTRAINT "turns_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "practice_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assists" ADD CONSTRAINT "assists_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "practice_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assists" ADD CONSTRAINT "assists_turn_id_fkey" FOREIGN KEY ("turn_id") REFERENCES "turns"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evaluations" ADD CONSTRAINT "evaluations_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "practice_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "usage_logs" ADD CONSTRAINT "usage_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
