CREATE TABLE shot (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  coffee_id    uuid NOT NULL REFERENCES coffee(id) ON DELETE CASCADE,
  basket       text NOT NULL DEFAULT 'double' CHECK (basket IN ('single', 'double')),
  clicks       integer NOT NULL CHECK (clicks >= 0),
  next_clicks  integer CHECK (next_clicks >= 0),
  duration_s   numeric(4,1) CHECK (duration_s > 0),
  taste        text CHECK (taste IN ('sour', 'balanced', 'bitter')),
  inconclusive boolean NOT NULL DEFAULT false,
  is_best      boolean NOT NULL DEFAULT false,
  comment      text NOT NULL DEFAULT '',
  dose_g       numeric(4,1) CHECK (dose_g > 0),
  yield_g      numeric(5,1) CHECK (yield_g > 0),
  created_at   timestamptz NOT NULL DEFAULT now(),
  CHECK (inconclusive OR duration_s IS NOT NULL),
  CHECK (NOT (is_best AND inconclusive))
);
CREATE INDEX shot_coffee_idx ON shot (coffee_id, created_at DESC);
CREATE UNIQUE INDEX shot_one_best_idx ON shot (coffee_id, basket) WHERE is_best;
