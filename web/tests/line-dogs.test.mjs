import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const root = new URL('../../', import.meta.url);
const json = (path) => JSON.parse(readFileSync(new URL(path, root), 'utf8'));
const manifest = json('web/assets/manifest.json');

test('private dog build offers two complete dog characters without old outfits', () => {
  for (const [character, label] of [['lulu', '小鸡毛'], ['lumei', '小白']]) {
    const ch = manifest.characters[character];
    assert.deepEqual(ch.order, ['classic']);
    assert.equal(ch.outfits.classic.label, label);
    for (const action of ['idle', 'quiet', 'happy', 'react', 'sleep', 'wave']) {
      assert.ok(manifest.clips[ch.outfits.classic.actions[action]], `${character}/${action}`);
    }
    for (const names of Object.values(manifest.toolClips)) {
      for (const name of names[character]) assert.ok(ch.outfits.classic.named[name], `${character}/${name}`);
    }
    assert.deepEqual(ch.weather, {});
  }
});

test('every shipped source is a recorded dog asset, including couples and stickers', () => {
  const known = new Set(json('assets/line-dogs/sources.json').assets.map((s) => `dog_${s.file.replace(/\.gif$/, '').replaceAll(' ', '_')}`));
  function check(value) {
    if (!value || typeof value !== 'object') return;
    if (value.gif) assert.ok(known.has(value.gif), `unrecorded asset ${value.gif}`);
    for (const nested of Object.values(value)) check(nested);
  }
  for (const path of ['assets/sprites.json', 'assets/couples.json', 'assets/stickers.json', 'assets/reactions.json']) check(json(path));
  assert.deepEqual(json('assets/sounds.json'), {});
  assert.ok(manifest.stickers.length >= 12);
  assert.ok(manifest.couples.hug && manifest.couples.kiss && manifest.couples.nuzzle);
});
