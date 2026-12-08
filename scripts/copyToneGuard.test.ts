import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import ts from "typescript";

function hasFormalEnding(text: string): boolean {
  if (text.includes("십시오")) return true;
  for (const match of text.matchAll(/([가-힣])니(?:다|까)/gu)) {
    if ((match[0].charCodeAt(0) - 0xac00) % 28 === 17) return true;
  }
  return false;
}

function scanCopy(file: string, source: string): string[] {
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true,
    file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const matches: string[] = [];
  function visit(node: ts.Node) {
    if (ts.isCallExpression(node)) {
      const callee = node.expression;
      if ((ts.isPropertyAccessExpression(callee) || ts.isElementAccessExpression(callee))
        && ts.isIdentifier(callee.expression) && callee.expression.text === "console") return;
    }
    if ((ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)
      || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)
      || ts.isJsxText(node)) && hasFormalEnding(node.text)) {
      const { line } = tree.getLineAndCharacterOfPosition(node.getStart(tree));
      matches.push(`${file}:${line + 1}: ${node.text.trim()}`);
    }
    ts.forEachChild(node, visit);
  }
  visit(tree);
  return matches;
}

test("155 T-9: distinguish formal endings from conversational copy", () => {
  for (const text of ["저장합니다", "없습니다.", "남깁니다", "표시됩니다", "핀입니까?", "확인하십시오", "없으니까 저장합니다"]) {
    assert.equal(hasFormalEnding(text), true, text);
  }
  for (const text of ["저장해요", "없어요.", "남겨요", "없으니까", "다시 시도해 주세요"]) {
    assert.equal(hasFormalEnding(text), false, text);
  }
});

test("155 T-9: app and src user-facing strings use conversational endings", () => {
  const matches = ["app", "src"].flatMap(dir => readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter(name => /\.tsx?$/.test(name) && !path.basename(name).includes(".test."))
    .sort()
    .flatMap(name => {
      const file = path.join(dir, name);
      return scanCopy(file, readFileSync(file, "utf8"));
    }));
  assert.equal(matches.length, 0, `${matches.length}곳\n${matches.join("\n")}`);
});
