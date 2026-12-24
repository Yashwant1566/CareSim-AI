CREATE TABLE IF NOT EXISTS sessions (
  id UUID PRIMARY KEY,
  scenario_id TEXT NOT NULL,
  scenario_title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'distress_stopped')),
  trust_score INTEGER NOT NULL DEFAULT 48 CHECK (trust_score BETWEEN 0 AND 100),
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  safety_stopped BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS turns (
  id BIGSERIAL PRIMARY KEY,
  session_id UUID NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('student', 'margaret', 'system')),
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS turns_session_created_idx ON turns(session_id, created_at);
ALTER TABLE turns ADD COLUMN IF NOT EXISTS coaching JSONB;

CREATE TABLE IF NOT EXISTS feedback (
  session_id UUID PRIMARY KEY REFERENCES sessions(id) ON DELETE CASCADE,
  overall_score INTEGER NOT NULL CHECK (overall_score BETWEEN 0 AND 100),
  communication_score INTEGER NOT NULL CHECK (communication_score BETWEEN 0 AND 100),
  consent_score INTEGER NOT NULL CHECK (consent_score BETWEEN 0 AND 100),
  dignity_score INTEGER NOT NULL CHECK (dignity_score BETWEEN 0 AND 100),
  summary TEXT NOT NULL,
  strengths JSONB NOT NULL DEFAULT '[]'::jsonb,
  suggestions JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE feedback ADD COLUMN IF NOT EXISTS skills JSONB;
