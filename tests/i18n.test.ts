import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveTargetPath } from '../lib/i18n';

test('locale switcher maps the homepage root to the French homepage', () => {
  assert.equal(resolveTargetPath('/', 'fr', null), '/fr');
  assert.equal(resolveTargetPath('/fr', 'ar', null), '/');
});

test('locale switcher preserves static routes and never synthesizes /fr/index', () => {
  assert.equal(resolveTargetPath('/a-propos', 'fr', null), '/fr/a-propos');
  assert.equal(resolveTargetPath('/fr/a-propos', 'ar', null), '/a-propos');
  assert.equal(resolveTargetPath('/contact', 'fr', null), '/fr/contact');
  assert.equal(resolveTargetPath('/fr/contact', 'ar', null), '/contact');
});
