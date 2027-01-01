-- Les graines : une tâche faite en donne une, chaque objet a son prix.
-- Les objets déjà posés ont coûté 5 tâches : le solde ne change pas.
ALTER TABLE garden_item ADD COLUMN price INTEGER NOT NULL DEFAULT 5;
