/**
 * Journal intime : chiffré sur ton ordinateur (AES-GCM, clé tirée de ton code par PBKDF2).
 * Le code n'est gardé nulle part. Sans lui, personne ne peut relire, pas même Nido.
 */
import { getDb } from "./index";
import { getSetting, setSetting } from "./repo";

const ROUNDS = 600_000;
const CHECK = "nido";

export interface Entry {
  id: string;
  created_at: string;
  text: string;
}
interface Sealed {
  iv: string;
  data: string;
}

const toText = (bytes: Uint8Array) => btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(""));
const toBytes = (text: string) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

async function keyFrom(code: string, salt: Uint8Array<ArrayBuffer>) {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(code.normalize("NFC")), "PBKDF2", false, [
    "deriveKey",
  ]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: ROUNDS, hash: "SHA-256" },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

async function seal(key: CryptoKey, text: string): Promise<Sealed> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(text));
  return { iv: toText(iv), data: toText(new Uint8Array(data)) };
}

async function open(key: CryptoKey, { iv, data }: Sealed): Promise<string> {
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: toBytes(iv) }, key, toBytes(data));
  return new TextDecoder().decode(plain);
}

export const hasJournal = async () => (await getSetting("journal")) !== null;

export async function createJournal(code: string): Promise<CryptoKey> {
  if (await hasJournal()) throw new Error("Le journal existe déjà.");
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await keyFrom(code, salt);
  await setSetting("journal", JSON.stringify({ salt: toText(salt), check: await seal(key, CHECK) }));
  return key;
}

/** La clé si le code est le bon, sinon null. */
export async function unlockJournal(code: string): Promise<CryptoKey | null> {
  const saved = JSON.parse((await getSetting("journal"))!) as { salt: string; check: Sealed };
  const key = await keyFrom(code, toBytes(saved.salt));
  return open(key, saved.check).then(
    (text) => (text === CHECK ? key : null),
    () => null,
  );
}

export async function entries(key: CryptoKey): Promise<Entry[]> {
  const db = await getDb();
  const rows = await db.select<Sealed & { id: string; created_at: string }>(
    "SELECT id, iv, data, created_at FROM journal_entry WHERE deleted_at IS NULL ORDER BY created_at DESC",
  );
  return Promise.all(rows.map(async (r) => ({ id: r.id, created_at: r.created_at, text: await open(key, r) })));
}

export async function addEntry(key: CryptoKey, text: string) {
  const db = await getDb();
  const at = new Date().toISOString();
  const sealed = await seal(key, text);
  await db.execute("INSERT INTO journal_entry (id, iv, data, created_at, updated_at) VALUES ($1, $2, $3, $4, $4)", [
    crypto.randomUUID(),
    sealed.iv,
    sealed.data,
    at,
  ]);
}

/** La page s'efface pour de bon ; seule la trace de suppression reste, pour une synchro future. */
export async function eraseEntry(id: string) {
  const db = await getDb();
  await db.execute("UPDATE journal_entry SET iv = '', data = '', deleted_at = $1, updated_at = $1 WHERE id = $2", [
    new Date().toISOString(),
    id,
  ]);
}
