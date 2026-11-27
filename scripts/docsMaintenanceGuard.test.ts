import { it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

function readDocument(relativePath: string): string {
  return readFileSync(join(process.cwd(), relativePath), "utf8");
}

it("110 T-1: work log records stay newest first", () => {
  const headings = readDocument("docs/development_next_steps.md")
    .split(/\r?\n/u)
    .flatMap((line, index) => line.startsWith("## ")
      ? [{ title: line, line: index + 1 }]
      : []);
  const datedHeadings = headings.flatMap((heading) => {
    const date = heading.title.match(/\d{4}-\d{2}-\d{2}/u)?.[0];
    return date ? [{ ...heading, date }] : [];
  });

  assert.ok(datedHeadings.length > 0, "The work log must contain dated level-two record headings.");
  let previous: (typeof datedHeadings)[number] | undefined;
  for (const heading of datedHeadings) {
    if (previous) {
      assert.ok(
        heading.date <= previous.date,
        `Work log date ${heading.date} at line ${heading.line} is newer than ${previous.date} at line ${previous.line}.`
      );
    }
    previous = heading;
  }

  const firstHeadingDate = headings[0]?.title.match(/\d{4}-\d{2}-\d{2}/u)?.[0];
  const newestRecordDate = datedHeadings.map((heading) => heading.date).sort().at(-1);
  assert.equal(firstHeadingDate, newestRecordDate, "The first level-two heading must have the newest record date.");
});

it("110 T-2: index status cells do not call synthetic checks complete", () => {
  const index = readDocument("docs/README.md");
  const misleadingRows = index.split(/\r?\n/u).filter((line) =>
    line.startsWith("| [") && line.includes("합성") && line.includes("검증 완료")
  );
  assert.deepEqual(misleadingRows, [], "Synthetic checks must not be called 검증 완료 in document index rows.");
  assert.ok(index.includes(
    '상태 칸 용어: **코드 검사 통과**(npm test·typecheck·lint) · **합성 웹 확인**(가짜 데이터로 브라우저 확인) · **실제 화면 확인**(실제 계정으로 웹·기기 확인) · **운영 반영**(배포 완료). 합성 데이터 확인에는 "검증 완료"를 쓰지 않는다.'
  ), "The index must define the exact status terminology from docs/110 section6.5-3.");
});

it("110 T-3: architecture examples use the scoped episode pin key", () => {
  const architecture = readDocument("docs/08_frontend_architecture.md");
  for (const legacy of [
    "byEpisode: (userId: string, episodeId: string)",
    "pins.byEpisode(userId, episodeId)",
    "pins.byEpisode(userId, pin.episode_id)"
  ]) {
    assert.ok(!architecture.includes(legacy), `The architecture must not retain the old example: ${legacy}`);
  }
  assert.ok(architecture.includes("byEpisode: (userId: string, contentId: string, episodeId: string)"));
  assert.ok(architecture.includes("['pins', userId, 'episode', contentId, episodeId]"));
});

it("110 T-4: codex attachments are ignored", () => {
  const lines = readDocument(".gitignore").split(/\r?\n/u);
  assert.ok(lines.includes(".codex-attachments/"), "The Codex attachment directory must have its own ignore line.");
});

it("110 T-5: the doc pattern says where work records go", () => {
  const pattern = readDocument("docs/00_codex_doc_pattern.md");
  assert.ok(pattern.includes("소개 문단 바로 아래에 최신 날짜가 위로 오게 추가한다"));
});
