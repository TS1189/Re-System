-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─────────────────────────────────────────────
-- ENUMS
-- ─────────────────────────────────────────────

CREATE TYPE broker_type AS ENUM ('retail', 'wholesale', 'mga');
CREATE TYPE line_of_business AS ENUM ('property', 'casualty', 'nsa', 'mortgage');
CREATE TYPE program_status AS ENUM ('active', 'expired', 'cancelled');
CREATE TYPE treaty_type AS ENUM ('xol', 'aggregate_xol', 'quota_share');
CREATE TYPE treaty_basis AS ENUM ('occurrence', 'aggregate', 'risk_attaching');
CREATE TYPE cat_model AS ENUM ('rms', 'air', 'verisk', 'internal', 'none');
CREATE TYPE submission_status AS ENUM (
  'received',
  'under_review',
  'info_requested',
  'quoted',
  'bound',
  'declined',
  'ntu'
);

-- ─────────────────────────────────────────────
-- BROKERS
-- ─────────────────────────────────────────────

CREATE TABLE brokers (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          TEXT NOT NULL,
  firm_name     TEXT NOT NULL,
  email         TEXT,
  phone         TEXT,
  address       TEXT,
  state         CHAR(2),
  broker_type   broker_type NOT NULL DEFAULT 'wholesale',
  notes         TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- CEDENTS
-- ─────────────────────────────────────────────

CREATE TABLE cedents (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_name        TEXT NOT NULL,
  domicile_state      CHAR(2),
  am_best_rating      TEXT,           -- e.g. 'A', 'A+', 'B++'
  am_best_outlook     TEXT,           -- e.g. 'Stable', 'Negative'
  surplus_lines       BOOLEAN NOT NULL DEFAULT FALSE,
  primary_broker_id   UUID REFERENCES brokers(id) ON DELETE SET NULL,
  notes               TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- PROGRAMS
-- ─────────────────────────────────────────────

CREATE TABLE programs (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  cedent_id         UUID NOT NULL REFERENCES cedents(id) ON DELETE CASCADE,
  program_name      TEXT NOT NULL,
  line_of_business  line_of_business NOT NULL DEFAULT 'property',
  effective_date    DATE,
  expiration_date   DATE,
  renewal_flag      BOOLEAN NOT NULL DEFAULT FALSE,
  status            program_status NOT NULL DEFAULT 'active',
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- SUBMISSIONS
-- ─────────────────────────────────────────────

CREATE TABLE submissions (
  id                          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  program_id                  UUID NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
  submission_date             DATE NOT NULL DEFAULT CURRENT_DATE,
  received_from_broker_id     UUID REFERENCES brokers(id) ON DELETE SET NULL,

  -- Treaty Structure
  treaty_type                 treaty_type NOT NULL,
  basis                       treaty_basis NOT NULL,
  policy_period_start         DATE,
  policy_period_end           DATE,

  -- Layer / Structure
  attachment_point            NUMERIC(18,2),
  limit                       NUMERIC(18,2),
  cession_pct                 NUMERIC(6,4),     -- e.g. 0.25 = 25%
  num_reinstatements          SMALLINT,
  reinstatement_cost_pct      NUMERIC(6,4),

  -- Exposure
  subject_premium             NUMERIC(18,2),
  tiv_total                   NUMERIC(18,2),
  tiv_by_state                JSONB,            -- { "FL": 500000000, "TX": 200000000 }
  dominant_perils             TEXT[],           -- ['wind','flood']
  cat_model_used              cat_model,
  cat_model_version           TEXT,
  pml_100yr                   NUMERIC(18,2),
  pml_250yr                   NUMERIC(18,2),
  pml_500yr                   NUMERIC(18,2),

  -- Pricing
  expiring_premium            NUMERIC(18,2),
  expiring_rate_on_line       NUMERIC(8,6),     -- e.g. 0.045 = 4.5%
  expiring_loss_ratio         NUMERIC(6,4),
  indicated_rate_on_line      NUMERIC(8,6),
  quoted_rate_on_line         NUMERIC(8,6),
  quoted_premium              NUMERIC(18,2),
  loss_history                JSONB,            -- [{ year, premium, losses, loss_ratio }]

  -- Workflow
  status                      submission_status NOT NULL DEFAULT 'received',
  underwriter_assigned        TEXT,
  target_bind_date            DATE,
  internal_notes              TEXT,

  created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER submissions_updated_at
  BEFORE UPDATE ON submissions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ─────────────────────────────────────────────
-- INDEXES
-- ─────────────────────────────────────────────

CREATE INDEX idx_programs_cedent_id ON programs(cedent_id);
CREATE INDEX idx_submissions_program_id ON submissions(program_id);
CREATE INDEX idx_submissions_status ON submissions(status);
CREATE INDEX idx_submissions_broker_id ON submissions(received_from_broker_id);
CREATE INDEX idx_cedents_primary_broker ON cedents(primary_broker_id);

-- ─────────────────────────────────────────────
-- ROW LEVEL SECURITY (placeholder — enable after auth setup)
-- ─────────────────────────────────────────────

ALTER TABLE brokers ENABLE ROW LEVEL SECURITY;
ALTER TABLE cedents ENABLE ROW LEVEL SECURITY;
ALTER TABLE programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;

-- Dev policy: allow all (replace with proper auth policies before production)
CREATE POLICY "allow_all_brokers" ON brokers FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all_cedents" ON cedents FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all_programs" ON programs FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all_submissions" ON submissions FOR ALL USING (true) WITH CHECK (true);
