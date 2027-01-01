-- Un objet ne se pose qu'une fois par décor.
UPDATE garden_item SET deleted_at = updated_at WHERE deleted_at IS NULL AND rowid NOT IN
  (SELECT MIN(rowid) FROM garden_item WHERE deleted_at IS NULL GROUP BY decor, object);
CREATE UNIQUE INDEX IF NOT EXISTS garden_item_once ON garden_item (decor, object) WHERE deleted_at IS NULL;
