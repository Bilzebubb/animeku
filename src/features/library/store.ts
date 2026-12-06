import { useSyncExternalStore } from "react";

// Data pengguna yang disimpan di perangkat (tanpa akun). Bentuk ini juga dipakai untuk file backup.
export interface HistoryEntry {
  animeId: string;
  animeTitle: string;
  posterUrl: string | null;
  episodeId: string;
  episodeTitle: string;
  watchedAt: number;
}

export interface FavoriteEntry {
  animeId: string;
  title: string;
  posterUrl: string | null;
  addedAt: number;
}

export interface Library {
  version: 1;
  // Satu entri per anime, episode terakhir yang dibuka; terbaru di depan.
  history: HistoryEntry[];
  favorites: FavoriteEntry[];
  // Semua episode yang pernah dibuka, untuk penanda di daftar episode.
  watchedEpisodeIds: string[];
}

const STORAGE_KEY = "animeku:library";
const EMPTY: Library = { version: 1, history: [], favorites: [], watchedEpisodeIds: [] };

const isString = (v: unknown): v is string => typeof v === "string" && v.length > 0;
const isTime = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const posterOf = (v: unknown) => (typeof v === "string" && v ? v : null);

// Validasi data dari luar (localStorage, file backup): entri rusak dibuang, bukan ditebak.
export function parseLibrary(raw: unknown): Library | null {
  if (typeof raw !== "object" || raw === null) return null;
  const data = raw as Record<string, unknown>;
  if (data.version !== 1) return null;

  const list = (v: unknown) => (Array.isArray(v) ? v : []) as Record<string, unknown>[];
  const history = list(data.history)
    .filter((e) => isString(e?.animeId) && isString(e.animeTitle) && isString(e.episodeId) && isTime(e.watchedAt))
    .map((e) => ({
      animeId: e.animeId as string,
      animeTitle: e.animeTitle as string,
      posterUrl: posterOf(e.posterUrl),
      episodeId: e.episodeId as string,
      episodeTitle: isString(e.episodeTitle) ? e.episodeTitle : (e.episodeId as string),
      watchedAt: e.watchedAt as number,
    }));
  const favorites = list(data.favorites)
    .filter((e) => isString(e?.animeId) && isString(e.title) && isTime(e.addedAt))
    .map((e) => ({
      animeId: e.animeId as string,
      title: e.title as string,
      posterUrl: posterOf(e.posterUrl),
      addedAt: e.addedAt as number,
    }));
  const watchedEpisodeIds = (Array.isArray(data.watchedEpisodeIds) ? data.watchedEpisodeIds : []).filter(isString);

  return { version: 1, history, favorites, watchedEpisodeIds: [...new Set(watchedEpisodeIds)] };
}

function load(): Library {
  try {
    return parseLibrary(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null")) ?? EMPTY;
  } catch {
    return EMPTY;
  }
}

let library = load();
const listeners = new Set<() => void>();

function save(next: Library) {
  library = next;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  listeners.forEach((listener) => listener());
}

export function useLibrary(): Library {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => library,
  );
}

export function exportLibrary(): string {
  return JSON.stringify(library, null, 2);
}

// Gabungkan backup ke data yang ada (tidak menimpa): entri yang sama diambil yang paling baru.
export function mergeLibrary(current: Library, incoming: Library): Library {
  const newest = <T,>(items: T[], key: (item: T) => string, time: (item: T) => number) =>
    [...items]
      .sort((a, b) => time(b) - time(a))
      .filter((item, index, all) => all.findIndex((other) => key(other) === key(item)) === index);

  return {
    version: 1,
    history: newest([...current.history, ...incoming.history], (e) => e.animeId, (e) => e.watchedAt),
    favorites: newest([...current.favorites, ...incoming.favorites], (e) => e.animeId, (e) => e.addedAt),
    watchedEpisodeIds: [...new Set([...current.watchedEpisodeIds, ...incoming.watchedEpisodeIds])],
  };
}

export function importLibrary(incoming: Library) {
  save(mergeLibrary(library, incoming));
}

export function recordWatch(entry: Omit<HistoryEntry, "watchedAt">) {
  save({
    ...library,
    history: [
      { ...entry, watchedAt: Date.now() },
      ...library.history.filter((e) => e.animeId !== entry.animeId),
    ],
    watchedEpisodeIds: library.watchedEpisodeIds.includes(entry.episodeId)
      ? library.watchedEpisodeIds
      : [...library.watchedEpisodeIds, entry.episodeId],
  });
}

export function removeHistory(animeId: string) {
  save({ ...library, history: library.history.filter((e) => e.animeId !== animeId) });
}

export function clearHistory() {
  save({ ...library, history: [], watchedEpisodeIds: [] });
}

export function toggleFavorite(entry: Omit<FavoriteEntry, "addedAt">) {
  const exists = library.favorites.some((e) => e.animeId === entry.animeId);
  save({
    ...library,
    favorites: exists
      ? library.favorites.filter((e) => e.animeId !== entry.animeId)
      : [{ ...entry, addedAt: Date.now() }, ...library.favorites],
  });
}
