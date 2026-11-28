import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
const root = process.cwd();
const read = (file: string) => fs.readFileSync(path.join(root, file), "utf8");
test("152 T-10: manual registration stays hidden until 117 is decided again", () => {
  assert.match(read("src/constants/features.ts"), /^export const MANUAL_CONTENT_ENABLED = false;$/m);
  const appFiles = (fs.readdirSync(path.join(root, "app"), { recursive: true }) as string[])
    .filter(file => file.endsWith(".tsx")).map(file => path.join("app", file));
  const entries = appFiles.filter(file => /router\.(push|replace|navigate)\(["'`]\/library\/manual/.test(read(file))).sort();
  assert.deepEqual(entries, ["app/(tabs)/library.tsx", "app/search.tsx"]);
  for (const file of entries) assert.ok(read(file).includes("MANUAL_CONTENT_ENABLED"), file);
  for (const file of ["app/library/manual/index.tsx", "app/library/manual/new.tsx", "app/library/manual/[id].tsx"]) {
    const text = read(file);
    assert.ok(text.includes("MANUAL_CONTENT_ENABLED") && text.includes('<Redirect href="/library" />'), file);
  }
});
