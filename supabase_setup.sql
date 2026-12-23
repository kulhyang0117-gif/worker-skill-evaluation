-- ============================================================
-- 작업자 숙련도 평가 시스템 - Supabase 테이블 생성
-- Supabase 대시보드 > SQL Editor 에서 실행하세요
-- ============================================================

-- 평가 기록 테이블
CREATE TABLE IF NOT EXISTS skill_eval_records (
  id           TEXT PRIMARY KEY,
  form_id      TEXT,
  form_title   TEXT,
  process_id   TEXT,
  worker_id    TEXT,
  worker_name  TEXT,
  worker_team  TEXT,
  date         DATE,
  evaluer      TEXT,
  score        INTEGER DEFAULT 0,
  max_score    INTEGER DEFAULT 100,
  status       TEXT    DEFAULT 'done',
  pass         BOOLEAN DEFAULT false,
  type         TEXT,
  pdf_page     INTEGER,
  details      JSONB,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- 회원 계정 테이블
CREATE TABLE IF NOT EXISTS skill_eval_accounts (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  team        TEXT,
  email       TEXT UNIQUE NOT NULL,
  pw_hash     TEXT NOT NULL,
  role        TEXT DEFAULT 'user',
  status      TEXT DEFAULT 'pending',
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- RLS 활성화
ALTER TABLE skill_eval_records  ENABLE ROW LEVEL SECURITY;
ALTER TABLE skill_eval_accounts ENABLE ROW LEVEL SECURITY;

-- anon 키로 전체 CRUD 허용 (내부 시스템)
CREATE POLICY "anon_all_records"  ON skill_eval_records  FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "anon_all_accounts" ON skill_eval_accounts FOR ALL TO anon USING (true) WITH CHECK (true);
