-- Both pictures are JPEG, resized in the browser. Own table so that list queries never load them.
CREATE TABLE coffee_photo (
  coffee_id  uuid PRIMARY KEY REFERENCES coffee(id) ON DELETE CASCADE,
  image      bytea NOT NULL,
  thumbnail  bytea NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
