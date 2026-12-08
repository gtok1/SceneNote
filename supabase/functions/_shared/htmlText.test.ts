import assert from "node:assert/strict";
import { test } from "node:test";

test("157 T-10: strip only HTML tags and keep bracketed names and comparisons", async () => {
  const { stripHtmlTags } = await import("./htmlText.ts");
  for (const value of ["<중기사>―― 그것은", "대대로 <검성>의", "<VR 게임>", "<Re:Zero>", "<B급 인생>", "1 < 2 > 0"]) {
    assert.equal(stripHtmlTags(value), value);
  }
  for (const [source, expected] of [
    ["a<br>b", "a b"], ["a<BR />b", "a b"], ["<i>Spy x Family</i>'s", "Spy x Family's"],
    ["<p>One</p><p>Two</p>", "One Two"], ['<a href="https://x">링크</a>', "링크"],
    ['<span title="3 > 2">작품</span>', "작품"]
  ] as const) {
    assert.equal(stripHtmlTags(source).replace(/\s+/gu, " ").trim(), expected);
  }
});
