CREATE TABLE coffee (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  brand      text NOT NULL,
  name       text NOT NULL,
  country    text NOT NULL DEFAULT '',
  notes      text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
