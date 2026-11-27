import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

const { discoverTests } = createRequire(import.meta.url)("./run-tests.cjs") as {
  discoverTests(root: string): string[];
};

function fixture(run: (root: string, put: (path: string) => void) => void) {
  const root = mkdtempSync(join(tmpdir(), "scenenote-discovery-unit-"));
  const put = (path: string) => {
    const full = join(root, path);
    mkdirSync(join(full, ".."), { recursive: true });
    writeFileSync(full, "");
  };
  try {
    for (const directory of ["src", "scripts", "supabase/functions"])
      mkdirSync(join(root, directory), { recursive: true });
    run(root, put);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

test("discovery keeps root and deep tests once across every test tree", () => {
  fixture((root, put) => {
    const expected = [
      "src/root.test.ts",
      "src/utils/deep/another/same.test.ts",
      "scripts/same.test.ts",
      "scripts/nested/한글 공백/same.test.ts",
      "supabase/functions/shared/deep/same.test.ts"
    ];
    for (const file of [...expected].reverse()) put(file);
    for (const file of [
      "app/outside.test.ts",
      "src/helper.ts",
      "src/view.test.tsx",
      "scripts/qa/manual.cjs",
      "src/node_modules/dependency.test.ts"
    ])
      put(file);
    assert.deepEqual(discoverTests(root), expected.map((file) => join(root, file)).sort());
  });
});

test("an empty discovery fails instead of silently passing", () => {
  fixture((root) => assert.throws(() => discoverTests(root), /No \.test\.ts files found/));
});

test("a missing test tree is reported instead of silently omitted", () => {
  fixture((root) => {
    rmSync(join(root, "scripts"), { recursive: true });
    assert.throws(() => discoverTests(root), { code: "ENOENT" });
  });
});
