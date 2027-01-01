import { tr } from "../lang";
/**
 * Export et import de tes données : un seul fichier JSON, lisible, qui reste chez toi.
 * Le journal intime y reste chiffré : il faut toujours ton code pour le relire.
 */
import { getDb } from "./index";

/** Dans cet ordre : un projet existe avant ses moments de travail. */
const TABLES = [
  "project", "time_session", "task", "water", "mood", "setting", "appointment",
  "shower", "reminder", "garden_credit", "garden_item", "feeling", "journal_entry",
];

type Row = Record<string, string | number | null>;
export interface Backup {
  app: "nido";
  format: 1;
  exported_at: string;
  tables: Record<string, Row[]>;
}

export async function makeBackup(): Promise<Backup> {
  const db = await getDb();
  const tables: Backup["tables"] = {};
  for (const t of TABLES) tables[t] = await db.select<Row>(`SELECT * FROM ${t}`);
  return { app: "nido", format: 1, exported_at: new Date().toISOString(), tables };
}

/** Lit un fichier d'export. Rien n'est touché s'il ne ressemble pas à des données Nido. */
export function readBackup(text: string): Backup {
  const data = JSON.parse(text) as Backup;
  const fine =
    data?.app === "nido" &&
    data.format === 1 &&
    TABLES.every((t) => {
      const rows = data.tables?.[t];
      return (
        Array.isArray(rows) &&
        rows.every(
          (r) =>
            r && typeof r.id === "string" &&
            Object.values(r).every((v) => v === null || typeof v === "string" || typeof v === "number"),
        )
      );
    });
  if (!fine) throw new Error(tr("ce fichier n'est pas un export de Nido"));
  return data;
}

async function write(backup: Backup) {
  const db = await getDb();
  for (const t of [...TABLES].reverse()) await db.execute(`DELETE FROM ${t}`);
  for (const t of TABLES) {
    // Seules les colonnes que Nido connaît sont reprises.
    const known = (await db.select<{ name: string }>(`PRAGMA table_info(${t})`)).map((c) => c.name);
    for (const row of backup.tables[t]) {
      const columns = known.filter((c) => c in row);
      const marks = columns.map((_, i) => `$${i + 1}`).join(", ");
      await db.execute(`INSERT INTO ${t} (${columns.join(", ")}) VALUES (${marks})`, columns.map((c) => row[c]));
    }
  }
}

/** Remplace tes données. Si quelque chose coince en route, les anciennes reviennent. */
export async function restore(next: Backup, previous: Backup) {
  try {
    await write(next);
  } catch (e) {
    await write(previous);
    throw e;
  }
}
