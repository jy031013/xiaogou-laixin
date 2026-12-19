// v0.28 review outfits: built as trial outfits ("trial": true), then promoted to regular outfits for release (星际宝贝
// stitch and 牛仔 cowboy dropped). The shipped manifest has no trial outfit left; every promoted one keeps to its own
// clips and joins the picker / launch / rotation. The 「试玩造型」 code stays (a trial outfit is only offered in
// 选择造型 → 「试玩造型」, never chosen at launch or by the 30-minute rotation) and is tested on a fixture.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as O from '../js/core/outfits.js';

const manifest = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'manifest.json'), 'utf8'));
const PROMOTED = { lumei: ['classic'], lulu: ['classic'] };
const trialsOf = (ch) => ch.order.filter((o) => ch.outfits[o].trial === true);

test('promoted outfits: no trial outfit left; 噜妹 11 + 5 = 16, 噜噜 11 + 18 = 29 (45), new ones after the old', () => {
  const counts = { lumei: 1, lulu: 1 };
  for (const [name, ids] of Object.entries(PROMOTED)) {
    const ch = manifest.characters[name];
    assert.deepEqual(trialsOf(ch), [], `${name}: no trial outfits`);
    assert.ok(Object.values(ch.outfits).every((o) => !('trial' in o)), `${name}: no trial flag at all`);
    assert.equal(ch.order.length, counts[name], `${name} outfits`);
    assert.deepEqual(ch.order.slice(-ids.length), ids, `${name}: promoted outfits last, in this order`);
    assert.deepEqual(O.regularOutfits(ch.order, trialsOf(ch)), ch.order, `${name}: rotation pool = every outfit`);
  }
  for (const gone of ['stitch', 'cowboy']) assert.ok(!(gone in manifest.characters.lulu.outfits), `lulu/${gone} dropped`);
  assert.ok(!Object.keys(manifest.clips).some((k) => /stitch|cowboy/.test(k)) && !JSON.stringify(manifest).includes('cowboy')
    && !JSON.stringify(manifest).includes('stitch'), 'nothing of stitch / cowboy left in the manifest');
});

test('promoted outfits: every role and named clip is its own (no clip shared with another outfit)', () => {
  for (const [name, ids] of Object.entries(PROMOTED)) {
    const ch = manifest.characters[name];
    for (const o of ids) {
      const of = ch.outfits[o];
      for (const a of ['idle', 'react', 'happy', 'quiet']) assert.ok(of.actions[a], `${name}/${o} has its own ${a}`);
      const own = new Set(Object.values(of.actions));
      for (const [other, spec] of Object.entries(ch.outfits)) {
        if (other === o) continue;
        for (const k of Object.values(spec.actions)) assert.ok(!own.has(k), `${name}/${o} shares ${k} with ${other}`);
      }
      const allowed = (n) => n.startsWith('dog_');
      for (const n of Object.keys(of.named)) assert.ok(allowed(n), `${name}/${o} named clip ${n} is drawn in its look`);
    }
  }
});

test('picker (fixture): trial outfits listed last and flagged, always choosable; launch / rotation never pick one', () => {
  const order = ['classic', 'frogcap', 'bear', 'xmastree', 'santa', 'xingshi'];
  const trials = ['frogcap', 'santa'];
  const labels = { classic: '经典', frogcap: '青蛙帽', bear: '小熊', xmastree: '圣诞树', santa: '圣诞老人', xingshi: '醒狮新年' };
  const seasons = { xmastree: 'christmas', santa: 'christmas', xingshi: 'springFestival' };
  const regular = O.regularOutfits(order, trials);
  assert.deepEqual(regular, ['classic', 'bear', 'xmastree', 'xingshi']);
  assert.deepEqual(O.regularOutfits(['a'], ['a']), ['a'], 'all trial → all of them');
  assert.deepEqual(O.regularOutfits(order, []), order, 'no trial → every outfit');
  const dec = Date.UTC(2026, 11, 10, 12), sept = Date.UTC(2026, 8, 28, 12);
  const rows = O.choices(order, labels, seasons, 'frogcap', null, sept, 'UTC', trials);
  assert.deepEqual(rows.filter((r) => r.trial).map((r) => r.name), trials);
  assert.deepEqual(rows.slice(0, 4).map((r) => r.name), regular, 'regular rows first');
  const santa = rows.find((r) => r.name === 'santa');
  assert.equal(santa.title, '圣诞老人');
  assert.equal(santa.enabled, true, 'a seasonal trial outfit can be tried on out of season');
  assert.ok(rows.find((r) => r.name === 'frogcap').current);
  assert.ok(!('trial' in rows[0]), 'regular rows keep the old shape');
  assert.equal(O.launchOutfit(regular, seasons, dec, 'UTC'), 'xmastree', 'December launch: 圣诞树, never a trial outfit');
  const picked = new Set();
  for (let i = 0; i < 400; i++) picked.add(O.nextOutfit(i % 2 ? 'frogcap' : 'classic', regular, seasons, dec, 'UTC', Math.random));
  for (const o of picked) assert.ok(!trials.includes(o), `rotation picked trial outfit ${o}`);
  assert.equal(O.resolvePin('santa', order, seasons, sept, 'UTC'), 'santa', 'a pinned trial outfit is kept');
  assert.equal(O.TRIAL_MENU_TITLE, '试玩造型');
});

test('shipped dog picker stays available year round and has no unavailable costumes', () => {
  for (const [character, label] of [['lulu', '小鸡毛'], ['lumei', '小白']]) {
    const ch = manifest.characters[character];
    const labels = { classic: label };
    for (const date of [Date.UTC(2026, 8, 28), Date.UTC(2026, 11, 10)]) {
      const rows = O.choices(ch.order, labels, {}, 'classic', null, date, 'UTC', trialsOf(ch));
      assert.equal(rows.length, 1);
      assert.ok(rows[0].enabled && rows[0].current && !rows[0].trial);
      assert.equal(O.launchOutfit(ch.order, {}, date, 'UTC'), 'classic');
      assert.equal(O.nextOutfit('classic', ch.order, {}, date, 'UTC'), null);
    }
  }
});

test('选择造型 menu: regular rows, then a 「试玩造型」 submenu', () => {
  const chosen = [];
  const items = O.outfitMenu([
    { id: 'classic', label: '经典', enabled: true, trial: false },
    { id: 'xingshi', label: '醒狮新年（节日限定）', enabled: false, trial: false },
    { id: 'frogcap', label: '青蛙帽星星裤', enabled: true, trial: true },
  ], 'frogcap', (id) => chosen.push(id));
  assert.deepEqual(items.map((i) => i.label ?? (i.separator ? '—' : '?')), ['经典', '醒狮新年（节日限定）', '—', '试玩造型']);
  assert.equal(items[1].disabled, true);
  const sub = items[3].submenu;
  assert.deepEqual(sub.map((i) => [i.label, i.checked]), [['青蛙帽星星裤', true]]);
  sub[0].onClick();
  assert.deepEqual(chosen, ['frogcap']);
  assert.deepEqual(O.outfitMenu([{ id: 'classic', label: '经典', enabled: true }], 'classic', () => {}).map((i) => i.label), ['经典'], 'no trial → no submenu');
});
