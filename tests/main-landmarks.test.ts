import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import * as ts from 'typescript';

const ROOT = process.cwd();
const SOURCE_ROOTS = ['app', 'components', 'lib'];
const ROOT_LAYOUT = path.join('components', 'RootLayout.tsx');

function collectTsxFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return collectTsxFiles(fullPath);
    return entry.isFile() && entry.name.endsWith('.tsx') ? [fullPath] : [];
  });
}

function countMainLandmarks(filePath: string): number {
  const source = readFileSync(filePath, 'utf8');
  const ast = ts.createSourceFile(filePath, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  let count = 0;

  const visit = (node: ts.Node) => {
    if (
      (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) &&
      ts.isIdentifier(node.tagName) &&
      node.tagName.text === 'main'
    ) {
      count += 1;
    }
    ts.forEachChild(node, visit);
  };

  visit(ast);
  return count;
}

test('RootLayout is the only TSX owner of the page-level main landmark', () => {
  const files = SOURCE_ROOTS.flatMap((root) => collectTsxFiles(path.join(ROOT, root)));
  const owners: string[] = [];

  for (const file of files) {
    const relativePath = path.relative(ROOT, file).split(path.sep).join('/');
    const count = countMainLandmarks(file);

    if (count > 0) owners.push(relativePath);

    if (relativePath === ROOT_LAYOUT) {
      assert.equal(count, 1, 'RootLayout must provide exactly one main landmark');
    } else {
      assert.equal(count, 0, `${relativePath} must not introduce a nested main landmark`);
    }
  }

  assert.deepEqual(owners, [ROOT_LAYOUT]);
});
