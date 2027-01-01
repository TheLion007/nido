import base from "../../src-tauri/migrations/001_init.sql?raw";
import step2 from "../../src-tauri/migrations/002_etape2.sql?raw";
import step3 from "../../src-tauri/migrations/003_jardin.sql?raw";
import once from "../../src-tauri/migrations/004_un_seul.sql?raw";
import help from "../../src-tauri/migrations/005_aide.sql?raw";
import seeds from "../../src-tauri/migrations/006_graines.sql?raw";

import { invoke } from "@tauri-apps/api/core";

export interface Db {
  execute(sql: string, params?: unknown[]): Promise<unknown>;
  select<T>(sql: string, params?: unknown[]): Promise<T[]>;
}

export const inTauri = "__TAURI_INTERNALS__" in window;

async function openTauri(): Promise<Db> {
  const { default: Database } = await import("@tauri-apps/plugin-sql");
  // Le dossier des données se choisit dans les Paramètres.
  const db = await Database.load(await invoke<string>("data_url"));
  return {
    execute: (sql, params = []) => db.execute(sql, params),
    select: <T>(sql: string, params: unknown[] = []) => db.select<T[]>(sql, params),
  };
}

/** Aperçu dans un navigateur, pour le développement seulement. */
async function openBrowser(): Promise<Db> {
  const { default: initSqlJs } = await import("sql.js");
  const { default: wasm } = await import("sql.js/dist/sql-wasm.wasm?url");
  const SQL = await initSqlJs({ locateFile: () => wasm });
  const saved = localStorage.getItem("nido-dev-db");
  const db = new SQL.Database(saved ? Uint8Array.from(atob(saved), (c) => c.charCodeAt(0)) : null);
  const version = db.exec("PRAGMA user_version")[0].values[0][0] as number;
  [base, step2, step3, once, help, seeds].slice(version).forEach((sql) => db.run(sql));
  db.run("PRAGMA user_version = 6");
  const persist = () =>
    localStorage.setItem("nido-dev-db", btoa(Array.from(db.export(), (b) => String.fromCharCode(b)).join("")));
  const bind = (params: unknown[]) =>
    Object.fromEntries(params.map((v, i) => [`$${i + 1}`, v])) as Record<string, string | number | null>;
  return {
    async execute(sql, params = []) {
      db.run(sql, bind(params));
      persist();
    },
    async select<T>(sql: string, params: unknown[] = []) {
      const stmt = db.prepare(sql);
      stmt.bind(bind(params));
      const rows: T[] = [];
      while (stmt.step()) rows.push(stmt.getAsObject() as T);
      stmt.free();
      return rows;
    },
  };
}

let opening: Promise<Db> | undefined;

export function getDb(): Promise<Db> {
  opening ??= inTauri || !import.meta.env.DEV ? openTauri() : openBrowser();
  return opening;
}
