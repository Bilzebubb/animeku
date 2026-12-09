// Tes penjaga data pengguna (validasi & penggabungan backup). Jalankan: npm test
import { test } from "node:test";
import assert from "node:assert/strict";

// store.ts membaca localStorage saat dimuat.
const memory = new Map<string, string>();
Object.assign(globalThis, {
  localStorage: { getItem: (k: string) => memory.get(k) ?? null, setItem: (k: string, v: string) => memory.set(k, v) },
});
const { parseLibrary, mergeLibrary, setEpisodesWatched, setChaptersRead, recordRead, saveReadingPage, exportLibrary } = await import("../src/features/library/store.ts");

const favorite = (animeId: string, addedAt: number) => ({
  animeId,
  title: animeId,
  posterUrl: null,
  addedAt,
  seenEpisodeCount: 3,
  notifiedEpisodeCount: null,
});

test("parseLibrary menolak data bukan library dan membuang entri rusak", () => {
  assert.equal(parseLibrary(null), null);
  assert.equal(parseLibrary({ version: 2 }), null);

  const parsed = parseLibrary({
    version: 1,
    history: [
      { animeId: "a", animeTitle: "A", episodeId: "a-1", watchedAt: 1 },
      { animeId: "", animeTitle: "Rusak", episodeId: "x", watchedAt: 1 },
    ],
    favorites: [favorite("a", 1), { animeId: "b" }],
    watchedEpisodeIds: ["a-1", "a-1", 5],
    progress: { "a-1": { position: 999, duration: 100, updatedAt: 1 }, rusak: { position: 1 } },
    preferredQuality: -1,
  });
  assert.ok(parsed);
  assert.deepEqual(parsed.history.map((e) => e.animeId), ["a"]);
  assert.equal(parsed.history[0].episodeTitle, "a-1"); // judul episode kosong → pakai id
  assert.deepEqual(parsed.favorites.map((e) => e.animeId), ["a"]);
  assert.deepEqual(parsed.watchedEpisodeIds, ["a-1"]);
  assert.deepEqual(Object.keys(parsed.progress), ["a-1"]);
  assert.equal(parsed.progress["a-1"].position, 100); // dipotong ke durasi
  assert.equal(parsed.preferredQuality, null);
});

test("mergeLibrary menggabungkan tanpa menghapus, entri terbaru menang", () => {
  const base = parseLibrary({ version: 1 })!;
  const current = {
    ...base,
    history: [{ animeId: "a", animeTitle: "A", posterUrl: null, episodeId: "a-2", episodeTitle: "2", watchedAt: 20 }],
    favorites: [favorite("a", 1)],
    watchedEpisodeIds: ["a-2"],
    progress: { "a-2": { position: 50, duration: 100, updatedAt: 20 } },
    preferredQuality: 480,
  };
  const incoming = {
    ...base,
    history: [
      { animeId: "a", animeTitle: "A", posterUrl: null, episodeId: "a-1", episodeTitle: "1", watchedAt: 10 },
      { animeId: "b", animeTitle: "B", posterUrl: null, episodeId: "b-1", episodeTitle: "1", watchedAt: 30 },
    ],
    favorites: [favorite("b", 2)],
    watchedEpisodeIds: ["a-1"],
    progress: { "a-2": { position: 10, duration: 100, updatedAt: 5 } },
    preferredQuality: 720,
  };

  const merged = mergeLibrary(current, incoming);
  assert.deepEqual(merged.history.map((e) => e.episodeId), ["b-1", "a-2"]); // a: yang lebih baru (a-2) menang
  assert.deepEqual(merged.favorites.map((e) => e.animeId).sort(), ["a", "b"]);
  assert.deepEqual(merged.watchedEpisodeIds.sort(), ["a-1", "a-2"]);
  assert.equal(merged.progress["a-2"].position, 50);
  assert.equal(merged.preferredQuality, 480); // pengaturan perangkat ini dipertahankan
});

test("setEpisodesWatched menandai tanpa duplikat dan hanya menghapus yang diminta", () => {
  const watched = () => JSON.parse(memory.get("animeku:library")!).watchedEpisodeIds;
  setEpisodesWatched(["ep-1", "ep-2", "ep-3"], true);
  setEpisodesWatched(["ep-2", "ep-3"], true);
  assert.deepEqual(watched(), ["ep-1", "ep-2", "ep-3"]);
  setEpisodesWatched(["ep-2"], false);
  assert.deepEqual(watched(), ["ep-1", "ep-3"]);
});

test("riwayat baca manga: data lama tanpa reading tetap valid, entri rusak dibuang, merge ambil terbaru", () => {
  const old = parseLibrary({ version: 1, history: [] })!;
  assert.deepEqual(old.reading, []);
  assert.deepEqual(old.readChapterIds, []);

  const read = (mangaId: string, chapterId: string, readAt: number) => ({
    mangaId,
    title: mangaId,
    posterUrl: null,
    chapterId,
    chapterTitle: chapterId,
    readAt,
  });
  const parsed = parseLibrary({
    version: 1,
    reading: [read("op", "op-1", 1), { mangaId: "rusak" }],
    readChapterIds: ["op-1", "op-1", 7],
  })!;
  assert.deepEqual(parsed.reading.map((e) => e.mangaId), ["op"]);
  assert.deepEqual(parsed.readChapterIds, ["op-1"]);

  const merged = mergeLibrary(
    { ...parsed, reading: [read("op", "op-2", 20)], readChapterIds: ["op-2"] },
    { ...parsed, reading: [read("op", "op-1", 10), read("nar", "nar-5", 30)], readChapterIds: ["op-1", "nar-5"] },
  );
  assert.deepEqual(merged.reading.map((e) => e.chapterId), ["nar-5", "op-2"]);
  assert.deepEqual(merged.readChapterIds.sort(), ["nar-5", "op-1", "op-2"]);
});

test("favorit manga: data lama → kosong, entri rusak dibuang, jumlah chapter tidak valid jadi null", () => {
  assert.deepEqual(parseLibrary({ version: 1 })!.mangaFavorites, []);
  const parsed = parseLibrary({
    version: 1,
    mangaFavorites: [
      { mangaId: "op", title: "One Piece", posterUrl: null, addedAt: 1, seenChapterCount: -3 },
      { mangaId: "rusak" },
    ],
  })!;
  assert.deepEqual(parsed.mangaFavorites, [
    { mangaId: "op", title: "One Piece", posterUrl: null, addedAt: 1, seenChapterCount: null, notifiedChapterCount: null },
  ]);
});

test("posisi halaman: dipertahankan untuk chapter yang sama, direset saat pindah chapter", () => {
  const reading = () => JSON.parse(exportLibrary()).reading[0];
  const entry = { mangaId: "op", title: "One Piece", posterUrl: null, chapterTitle: "Chapter 1" };
  recordRead({ ...entry, chapterId: "op-1" });
  saveReadingPage("op-1", 7);
  saveReadingPage("chapter-lain", 3);
  recordRead({ ...entry, chapterId: "op-1" });
  assert.equal(reading().page, 7);
  recordRead({ ...entry, chapterId: "op-2" });
  assert.equal(reading().page, 0);
});

test("setChaptersRead menandai tanpa duplikat dan hanya menghapus yang diminta", () => {
  setChaptersRead(["c-1", "c-2", "c-3"], true);
  setChaptersRead(["c-3"], true);
  setChaptersRead(["c-2"], false);
  const ids = JSON.parse(exportLibrary()).readChapterIds;
  assert.ok(ids.includes("c-1") && ids.includes("c-3") && !ids.includes("c-2"));
  assert.equal(ids.filter((id: string) => id === "c-3").length, 1);
});
