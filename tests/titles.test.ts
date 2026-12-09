import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeTitle, seriesTitle } from "../src/services/api/titles.ts";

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
