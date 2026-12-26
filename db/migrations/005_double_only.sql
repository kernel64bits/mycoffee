-- Single shots are removed for now: their shots are deleted and every shot is a double.
DELETE FROM shot WHERE basket = 'single';
DROP INDEX shot_one_best_idx;
ALTER TABLE shot DROP COLUMN basket;
CREATE UNIQUE INDEX shot_one_best_idx ON shot (coffee_id) WHERE is_best;
