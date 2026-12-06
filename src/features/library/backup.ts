import { open, save } from "@tauri-apps/plugin-dialog";
import { readTextFile, writeTextFile } from "@tauri-apps/plugin-fs";
import { exportLibrary, importLibrary, parseLibrary } from "./store";

const filters = [{ name: "Backup WiBilzebub", extensions: ["json"] }];

// Hasil null berarti pengguna membatalkan dialog.
export async function exportBackup(): Promise<string | null> {
  const date = new Date().toISOString().slice(0, 10);
  const path = await save({ defaultPath: `wibilzebub-backup-${date}.json`, filters });
  if (!path) return null;
  await writeTextFile(path, exportLibrary());
  return path;
}

export async function importBackup(): Promise<{ history: number; favorites: number } | null> {
  const path = await open({ multiple: false, directory: false, filters });
  if (!path) return null;

  let raw: unknown;
  try {
    raw = JSON.parse(await readTextFile(path));
  } catch {
    throw new Error("File ini bukan backup WiBilzebub yang valid.");
  }
  const incoming = parseLibrary(raw);
  if (!incoming) throw new Error("File ini bukan backup WiBilzebub yang valid.");

  importLibrary(incoming);
  return { history: incoming.history.length, favorites: incoming.favorites.length };
}
