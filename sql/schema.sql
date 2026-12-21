/* CloudWise Neon PostgreSQL schema (Step 6) */
/* Execute this script in the Neon SQL Editor before saving scenarios. */

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS scenarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  workload JSONB NOT NULL,
  recommendation JSONB,
  cost_estimate JSONB NOT NULL,
  elasticity_result JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_scenarios_created_at
  ON scenarios (created_at DESC);
