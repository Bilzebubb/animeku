import { test } from "node:test";
import assert from "node:assert/strict";
import { komikuSlug } from "../src/services/api/ids.ts";

test("komikuSlug mengambil slug dari href mutlak maupun relatif", () => {
  assert.equal(komikuSlug("https://komiku.org/manga/komik-one-piece-indo/"), "komik-one-piece-indo");
  assert.equal(komikuSlug("/manga/one-piece-ace-story/"), "one-piece-ace-story");
  assert.equal(komikuSlug("/one-piece-chapter-1201/"), "one-piece-chapter-1201");
});

test("komikuSlug menolak bentuk yang bisa mengubah alamat request", () => {
  assert.equal(komikuSlug(null), null);
  assert.equal(komikuSlug(""), null);
  assert.equal(komikuSlug("/"), null);
  assert.equal(komikuSlug("/manga/..%2Fadmin/"), null);
  assert.equal(komikuSlug("/manga/a?b=1"), "a"); // query dibuang
  assert.equal(komikuSlug("/manga/-x/"), null);
});
