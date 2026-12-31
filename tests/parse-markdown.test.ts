import assert from 'node:assert/strict';
import test from 'node:test';
import { parseMarkdown, stripFrontmatterAndLeadingH1 } from '../lib/utils/parseMarkdown';

test('stripFrontmatterAndLeadingH1 removes YAML frontmatter and the leading H1', () => {
  const input = '---\ntitle: X\ndateISO: 2026-01-01\n---\n# Heading\n\nBody text.';
  const out = stripFrontmatterAndLeadingH1(input);
  assert.ok(!out.includes('title: X'));
  assert.ok(!out.includes('# Heading'));
  assert.ok(out.startsWith('Body text'));
});

test('parseMarkdown strips script tags and event handlers', async () => {
  const html = await parseMarkdown(
    'Hello <script>alert(1)</script> <span onclick="alert(2)">world</span>',
  );
  assert.ok(!html.includes('<script'), html);
  assert.ok(!html.includes('onclick'), html);
  assert.ok(html.includes('world'), html);
});

test('parseMarkdown neutralizes javascript: links but keeps safe https links with rel/target', async () => {
  const html = await parseMarkdown(
    '[bad](javascript:alert(1)) and [good](https://example.com/page)',
  );
  assert.ok(!html.includes('javascript:'), html);
  assert.ok(html.includes('href="https://example.com/page"'), html);
  assert.ok(html.includes('rel="noopener noreferrer"'), html);
  assert.ok(html.includes('target="_blank"'), html);
});

test('parseMarkdown drops data: image sources (protocols allowlist)', async () => {
  const html = await parseMarkdown('![x](data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==)');
  assert.ok(!html.includes('data:text/html'), html);
});
