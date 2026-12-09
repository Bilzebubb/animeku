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
  // Jumlah episode saat terakhir dilihat; episode di atas angka ini dihitung "baru". null = belum diketahui.
  seenEpisodeCount: number | null;
  // Jumlah episode saat notifikasi terakhir dikirim, supaya episode yang sama tidak dinotifikasi ulang.
  notifiedEpisodeCount: number | null;
}

export interface EpisodeProgress {
  // Detik.
  position: number;
  duration: number;
  updatedAt: number;
}

// Manga yang sedang dibaca: satu entri per manga, chapter terakhir yang dibuka.
export interface ReadingEntry {
  mangaId: string;
  title: string;
  posterUrl: string | null;
  chapterId: string;
  chapterTitle: string;
  readAt: number;
  // Halaman (gambar ke-n, dari 0) teratas di layar saat terakhir membaca chapter ini.
  page: number;
}

export interface MangaFavoriteEntry {
  mangaId: string;
  title: string;
  posterUrl: string | null;
  addedAt: number;
  // Jumlah chapter saat terakhir dilihat; di atas angka ini dihitung "baru". null = belum diketahui.
  seenChapterCount: number | null;
  // Jumlah chapter saat notifikasi terakhir dikirim (desktop; Android mencatatnya sendiri di worker).
  notifiedChapterCount: number | null;
}

export interface Library {
  version: 1;
  // Satu entri per anime, episode terakhir yang dibuka; terbaru di depan.
  history: HistoryEntry[];
  favorites: FavoriteEntry[];
  // Semua episode yang pernah dibuka, untuk penanda di daftar episode.
  watchedEpisodeIds: string[];
  // Posisi terakhir per episode (hanya dari pemutar sendiri; embed pihak ketiga tidak memberi progres).
  progress: Record<string, EpisodeProgress>;
  // Kualitas video yang dipilih otomatis (mis. 480); null = tertinggi yang tersedia.
  preferredQuality: number | null;
  // Manga: terbaru di depan; ditambahkan tanpa menaikkan version (data lama → kosong).
  reading: ReadingEntry[];
  // Semua chapter yang pernah dibuka, untuk penanda di daftar chapter.
  readChapterIds: string[];
  mangaFavorites: MangaFavoriteEntry[];
}

const STORAGE_KEY = "animeku:library";
const EMPTY: Library = {
  version: 1,
  history: [],
  favorites: [],
  watchedEpisodeIds: [],
  progress: {},
  preferredQuality: null,
  reading: [],
  readChapterIds: [],
  mangaFavorites: [],
};

const isString = (v: unknown): v is string => typeof v === "string" && v.length > 0;
const isTime = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const countOf = (v: unknown) => (Number.isInteger(v) && (v as number) >= 0 ? (v as number) : null);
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
      seenEpisodeCount: countOf(e.seenEpisodeCount),
      notifiedEpisodeCount: countOf(e.notifiedEpisodeCount),
    }));
  const watchedEpisodeIds = (Array.isArray(data.watchedEpisodeIds) ? data.watchedEpisodeIds : []).filter(isString);

  // Data lama tanpa progress tetap valid (version tetap 1).
  const progress: Record<string, EpisodeProgress> = {};
  const rawProgress = typeof data.progress === "object" && data.progress !== null ? data.progress : {};
  for (const [episodeId, e] of Object.entries(rawProgress as Record<string, Record<string, unknown>>)) {
    if (isString(episodeId) && isTime(e?.position) && isTime(e.duration) && e.duration > 0 && isTime(e.updatedAt))
      progress[episodeId] = {
        position: Math.min(Math.max(e.position, 0), e.duration),
        duration: e.duration,
        updatedAt: e.updatedAt,
      };
  }

  const preferredQuality =
    Number.isInteger(data.preferredQuality) && (data.preferredQuality as number) > 0
      ? (data.preferredQuality as number)
      : null;

  const reading = list(data.reading)
    .filter((e) => isString(e?.mangaId) && isString(e.title) && isString(e.chapterId) && isTime(e.readAt))
    .map((e) => ({
      mangaId: e.mangaId as string,
      title: e.title as string,
      posterUrl: posterOf(e.posterUrl),
      chapterId: e.chapterId as string,
      chapterTitle: isString(e.chapterTitle) ? e.chapterTitle : (e.chapterId as string),
      readAt: e.readAt as number,
      page: countOf(e.page) ?? 0,
    }));
  const readChapterIds = (Array.isArray(data.readChapterIds) ? data.readChapterIds : []).filter(isString);
  const mangaFavorites = list(data.mangaFavorites)
    .filter((e) => isString(e?.mangaId) && isString(e.title) && isTime(e.addedAt))
    .map((e) => ({
      mangaId: e.mangaId as string,
      title: e.title as string,
      posterUrl: posterOf(e.posterUrl),
      addedAt: e.addedAt as number,
      seenChapterCount: countOf(e.seenChapterCount),
      notifiedChapterCount: countOf(e.notifiedChapterCount),
    }));

  return {
    version: 1,
    history,
    favorites,
    watchedEpisodeIds: [...new Set(watchedEpisodeIds)],
    progress,
    preferredQuality,
    reading,
    readChapterIds: [...new Set(readChapterIds)],
    mangaFavorites,
  };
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
    // Pengaturan di perangkat ini dipertahankan; dari backup hanya kalau di sini belum diatur.
    preferredQuality: current.preferredQuality ?? incoming.preferredQuality,
    progress: Object.fromEntries(
      newest(
        [...Object.entries(current.progress), ...Object.entries(incoming.progress)],
        ([episodeId]) => episodeId,
        ([, e]) => e.updatedAt,
      ),
    ),
    reading: newest([...current.reading, ...incoming.reading], (e) => e.mangaId, (e) => e.readAt),
    readChapterIds: [...new Set([...current.readChapterIds, ...incoming.readChapterIds])],
    mangaFavorites: newest([...current.mangaFavorites, ...incoming.mangaFavorites], (e) => e.mangaId, (e) => e.addedAt),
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

// Dicatat saat halaman baca chapter dibuka; posisi halaman dipertahankan kalau chapternya sama.
export function recordRead(entry: Omit<ReadingEntry, "readAt" | "page">) {
  const previous = library.reading.find((e) => e.mangaId === entry.mangaId);
  const page = previous?.chapterId === entry.chapterId ? previous.page : 0;
  save({
    ...library,
    reading: [{ ...entry, readAt: Date.now(), page }, ...library.reading.filter((e) => e.mangaId !== entry.mangaId)],
    readChapterIds: library.readChapterIds.includes(entry.chapterId)
      ? library.readChapterIds
      : [...library.readChapterIds, entry.chapterId],
  });
}

// Posisi baca hanya untuk chapter terakhir tiap manga (disimpan di entri reading-nya).
export function saveReadingPage(chapterId: string, page: number) {
  const entry = library.reading.find((e) => e.chapterId === chapterId);
  if (!entry || entry.page === page) return;
  save({ ...library, reading: library.reading.map((e) => (e === entry ? { ...e, page } : e)) });
}

// Tandai chapter sudah/belum dibaca secara manual (menu tahan chapter di halaman manga).
export function setChaptersRead(chapterIds: string[], read: boolean) {
  const ids = new Set(chapterIds);
  save({
    ...library,
    readChapterIds: read
      ? [...new Set([...library.readChapterIds, ...chapterIds])]
      : library.readChapterIds.filter((id) => !ids.has(id)),
  });
}

export function toggleMangaFavorite(entry: Omit<MangaFavoriteEntry, "addedAt">) {
  const exists = library.mangaFavorites.some((e) => e.mangaId === entry.mangaId);
  save({
    ...library,
    mangaFavorites: exists
      ? library.mangaFavorites.filter((e) => e.mangaId !== entry.mangaId)
      : [{ ...entry, addedAt: Date.now() }, ...library.mangaFavorites],
  });
}

export function markChaptersNotified(counts: Map<string, number>) {
  save({
    ...library,
    mangaFavorites: library.mangaFavorites.map((e) =>
      counts.has(e.mangaId) ? { ...e, notifiedChapterCount: counts.get(e.mangaId)! } : e,
    ),
  });
}

// Tandai semua chapter manga favorit sudah dilihat (tidak menyimpan kalau tidak berubah).
export function markChaptersSeen(mangaId: string, chapterCount: number) {
  const favorite = library.mangaFavorites.find((e) => e.mangaId === mangaId);
  if (!favorite || favorite.seenChapterCount === chapterCount) return;
  save({
    ...library,
    mangaFavorites: library.mangaFavorites.map((e) =>
      e.mangaId === mangaId ? { ...e, seenChapterCount: chapterCount } : e,
    ),
  });
}

export function clearReading() {
  save({ ...library, reading: [], readChapterIds: [] });
}

export function removeReading(mangaId: string) {
  save({ ...library, reading: library.reading.filter((e) => e.mangaId !== mangaId) });
}

// Tandai episode sudah/belum ditonton secara manual (menu tahan episode di halaman anime).
export function setEpisodesWatched(episodeIds: string[], watched: boolean) {
  const ids = new Set(episodeIds);
  save({
    ...library,
    watchedEpisodeIds: watched
      ? [...new Set([...library.watchedEpisodeIds, ...episodeIds])]
      : library.watchedEpisodeIds.filter((id) => !ids.has(id)),
  });
}

export function removeHistory(animeId: string) {
  save({ ...library, history: library.history.filter((e) => e.animeId !== animeId) });
}

export function clearHistory() {
  save({ ...library, history: [], watchedEpisodeIds: [], progress: {} });
}

// shortcut: progres disimpan untuk setiap episode tanpa batas, pangkas yang lama kalau ukurannya mulai terasa.
export function saveProgress(episodeId: string, position: number, duration: number) {
  if (!Number.isFinite(position) || !Number.isFinite(duration) || duration <= 0) return;
  save({
    ...library,
    progress: { ...library.progress, [episodeId]: { position, duration, updatedAt: Date.now() } },
  });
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

export function markEpisodesNotified(counts: Map<string, number>) {
  save({
    ...library,
    favorites: library.favorites.map((e) =>
      counts.has(e.animeId) ? { ...e, notifiedEpisodeCount: counts.get(e.animeId)! } : e,
    ),
  });
}

export function setPreferredQuality(preferredQuality: number | null) {
  save({ ...library, preferredQuality });
}

// Tandai semua episode anime favorit sudah dilihat (tidak menyimpan kalau tidak berubah).
export function markEpisodesSeen(animeId: string, episodeCount: number) {
  const favorite = library.favorites.find((e) => e.animeId === animeId);
  if (!favorite || favorite.seenEpisodeCount === episodeCount) return;
  save({
    ...library,
    favorites: library.favorites.map((e) =>
      e.animeId === animeId ? { ...e, seenEpisodeCount: episodeCount } : e,
    ),
  });
}
