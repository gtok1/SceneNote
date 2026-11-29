import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const sources = ["app", "src"].flatMap(dir => (fs.readdirSync(path.join(root, dir), { recursive: true }) as string[])
  .filter(file => /\.(ts|tsx)$/.test(file) && !/\.test\.(ts|tsx)$/.test(file)).map(file => path.join(dir, file)));
const read = (file: string) => fs.readFileSync(path.join(root, file), "utf8");

test("153 T-8: read retry buttons and focus moves live in one place", () => {
  const retryLiterals = sources.flatMap(file => Array.from(read(file).matchAll(/accessibilityLabel="[^"]*다시 불러오기"/g), () => file)).sort();
  const focusCopies = sources.filter(file => file !== "src/hooks/useModalFocus.ts")
    .flatMap(file => Array.from(read(file).matchAll(/contains\(document\.activeElement\)/g), () => file)).sort();
  assert.deepEqual({ retryLiterals, focusCopies }, { retryLiterals: [], focusCopies: [] },
    `${retryLiterals.length} retry literals, ${focusCopies.length} focus copies`);
  assert.ok(read("src/hooks/useModalFocus.ts").includes("contains(document.activeElement)"));
});
