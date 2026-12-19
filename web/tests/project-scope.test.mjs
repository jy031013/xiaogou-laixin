import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = fileURLToPath(new URL('../../', import.meta.url));
test('the private project contains only dog artwork and Mac/web distribution targets', () => {
  for (const path of ['windows', 'linux', 'functions', 'tools/pixoo-bridge', 'docs/demo', 'assets/sounds']) {
    assert.equal(existsSync(resolve(root, path)), false, `${path} is no longer shipped`);
  }
  assert.ok(readdirSync(resolve(root, 'assets/gifs')).every((name) => name.startsWith('dog_')));
  assert.match(readFileSync(resolve(root, 'README.md'), 'utf8'), /https:\/\/github\.com\/richardzhuang0412\/LuluConnect/);
});

test('all relative JavaScript imports still resolve after removing platform adapters', () => {
  function visit(dir) {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const path = resolve(dir, e.name);
      if (e.isDirectory()) visit(path);
      else if (e.name.endsWith('.js')) {
        const source = readFileSync(path, 'utf8');
        for (const m of source.matchAll(/(?:from\s*|import\s*\()\s*["'](\.[^"']+)["']/g)) {
          assert.ok(existsSync(resolve(dirname(path), m[1])), `${path} imports ${m[1]}`);
        }
      }
    }
  }
  visit(resolve(root, 'web/js'));
});

test('desktop web keeps local notifications and offline support without mobile push', () => {
  const settings = readFileSync(resolve(root, 'web/js/ui/settings-tab.js'), 'utf8');
  const sw = readFileSync(resolve(root, 'web/sw.js'), 'utf8');
  assert.doesNotMatch(settings, /push-section|initPush|pushSection/);
  assert.doesNotMatch(sw, /addEventListener\("push"/);
  assert.match(sw, /addEventListener\("fetch"/);
  assert.match(sw, /addEventListener\("notificationclick"/);
});
