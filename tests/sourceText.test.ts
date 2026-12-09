import { test } from "node:test";
import assert from "node:assert/strict";
import { formatDuration, formatStatus } from "../src/services/api/sourceText.ts";

test("formatDuration membahasakan durasi episode dan movie", () => {
  assert.equal(formatDuration("22 min. per ep."), "22 mnt/ep");
  assert.equal(formatDuration("2 hr. 35 min. per ep.", false), "2 jam 35 mnt");
  assert.equal(formatDuration("24 menit"), "24 menit/ep");
});

test("formatStatus menerjemahkan status yang dikenal, sisanya apa adanya", () => {
  assert.equal(formatStatus("Ongoing"), "Sedang tayang");
  assert.equal(formatStatus("Completed"), "Tamat");
  assert.equal(formatStatus("Hiatus"), "Hiatus");
});
