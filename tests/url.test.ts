import { test } from "node:test";
import assert from "node:assert/strict";
import { parseOrigin, webUrl } from "../src/services/api/url.ts";

const BASE = "https://otakudesu.blog";

test("webUrl menolak skema selain http(s)", () => {
  assert.equal(webUrl("javascript:alert(1)", BASE), null);
  assert.equal(webUrl(" JavaScript:alert(1)", BASE), null);
  assert.equal(webUrl("data:text/html,<script>1</script>", BASE), null);
  assert.equal(webUrl("", BASE), null);
  assert.equal(webUrl(null, BASE), null);
});

test("webUrl menerima http(s) dan melengkapi alamat relatif", () => {
  assert.equal(webUrl("https://upbolt.to/e/abc", BASE), "https://upbolt.to/e/abc");
  assert.equal(webUrl("//filedon.co/embed/x", BASE), "https://filedon.co/embed/x");
  assert.equal(webUrl("/player?id=1", BASE), "https://otakudesu.blog/player?id=1");
});

test("parseOrigin hanya menerima https", () => {
  assert.equal(parseOrigin("https://otakudesu.cloud/path"), "https://otakudesu.cloud");
  assert.equal(parseOrigin("http://otakudesu.cloud"), null);
  assert.equal(parseOrigin("javascript:alert(1)"), null);
  assert.equal(parseOrigin(42), null);
});
