import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
const root = process.cwd();
const read = (file: string) => fs.readFileSync(path.join(root, file), "utf8");
const section = (text: string, heading: string) => text.split(heading)[1]!.split(/^## /m)[0]!;
test("129 T-1: agents start from the work direction guide", () => {
  const start = section(read("AGENTS.md"), "## 시작과 명세 선택");
  assert.match(start, /^2\. .*docs\/00_work_chapters\.md/m);
  assert.ok(start.indexOf("docs/00_work_chapters.md") < start.indexOf("docs/README.md"));
  const rows = start.split("\n").filter(line => line.startsWith("|"));
  assert.match(rows[2]!, /다음 작업 고르기·챕터 진행/);
});
test("129 T-2: the doc pattern bundles small fixes and records the chapter", () => {
  const text = read("docs/00_codex_doc_pattern.md");
  assert.ok(text.includes("한 명세에 묶는다"));
  assert.ok(text.includes("챕터: CHn · 계획: CHn-k · 계기:"));
  assert.ok(!text.includes("1페이지로 줄일지언정 없애지는 않는다"));
});
test("129 T-3: exactly one chapter is in progress", () => {
  const roadmap = section(read("docs/00_work_chapters.md"), "## 9. 로드맵");
  const rows = roadmap.split("\n").filter(line => /^\| CH\d+ /.test(line));
  assert.equal(rows.filter(row => row.split("|")[3]!.trim() === "진행 중").length, 1);
});
test("129 T-4: new specs name their chapter", () => {
  const files = fs.readdirSync(path.join(root, "docs")).filter(file => {
    const match = /^(\d+)_.*\.md$/.exec(file);
    return match && Number(match[1]) >= 130;
  });
  for (const file of files) {
    assert.ok(read("docs/" + file).split("\n").slice(0, 12).some(line => line.startsWith("챕터: CH")), file + " lacks a chapter in its first 12 lines");
  }
});
test("129 T-5: the index points to the guide first", () => {
  const start = section(read("docs/README.md"), "## 목적에 따라 시작하기");
  const rows = start.split("\n").filter(line => line.startsWith("|"));
  assert.ok(rows[2]!.includes("00_work_chapters.md"));
});
