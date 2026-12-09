import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeTitle, rankByTitle, searchTerms, seriesTitle } from "../src/services/api/titles.ts";

test("seriesTitle membuang subjudul dan penanda season", () => {
  assert.equal(seriesTitle("One Piece"), "One Piece");
  assert.equal(seriesTitle("Youjo Senki Season 2"), "Youjo Senki");
  assert.equal(seriesTitle("Kimetsu no Yaiba: Yuukaku-hen"), "Kimetsu no Yaiba");
  assert.equal(seriesTitle("Boku no Hero Academia 7th Season"), "Boku no Hero Academia");
  assert.equal(seriesTitle("Shingeki no Kyojin S3"), "Shingeki no Kyojin");
  assert.equal(seriesTitle("Spy x Family Part 2"), "Spy x Family");
});

test("normalizeTitle mengabaikan huruf besar, tanda baca, dan akhiran subtitle", () => {
  assert.equal(normalizeTitle("One Piece Subtitle Indonesia"), normalizeTitle("one-piece"));
});

test("searchTerms: judul dasar seri, tanpa kata kunci sendiri dan tanpa duplikat", () => {
  assert.deepEqual(
    searchTerms("attack on titan", [
      "Shingeki no Kyojin",
      "Attack on Titan",
      "Shingeki no Kyojin Season 2",
      "Attack on Titan Season 2",
    ]),
    ["Shingeki no Kyojin"],
  );
  assert.deepEqual(searchTerms("rezero", ["Re:Zero kara Hajimeru Isekai Seikatsu"]), ["Re:Zero kara Hajimeru Isekai Seikatsu"]);
  assert.equal(searchTerms("x", ["A1", "B2", "C3", "D4", "E5"].map((t) => `Judul ${t}`)).length, 3);
});

test("rankByTitle: tanpa duplikat, yang paling mirip di depan, typo tetap cocok", () => {
  const item = (id: string, title: string) => ({ id, title });
  const ranked = rankByTitle(
    [
      [item("a", "Horimiya: Piece"), item("b", "One Piece")],
      [item("b", "One Piece"), item("c", "One Punch Man"), item("d", "One Piece Film: Red")],
    ],
    ["one pice", "One Piece"],
  );
  assert.deepEqual(ranked.map((r) => r.id).slice(0, 2), ["b", "d"]);
  assert.equal(new Set(ranked.map((r) => r.id)).size, ranked.length);
  // Hanya typo, tanpa judul lain: "One Piece" tetap di atas "One Punch Man".
  const typo = rankByTitle([[item("c", "One Punch Man"), item("b", "One Piece")]], ["one pice"]);
  assert.equal(typo[0].id, "b");
  // Judul yang sama persis di depan; yang hampir tidak mirip dibuang kalau ada yang jelas cocok.
  const exact = rankByTitle(
    [[item("ace", "One Piece: Ace Story"), item("op", "One Piece"), item("spice", "Ookami to Koushinryou")]],
    ["one piece"],
  );
  assert.deepEqual(exact.map((r) => r.id), ["op", "ace"]);
  // Tidak ada yang jelas cocok: tidak ada yang dibuang.
  assert.equal(rankByTitle([[item("x", "Abc Def"), item("y", "Ghi Jkl")]], ["zzz"]).length, 2);
});
