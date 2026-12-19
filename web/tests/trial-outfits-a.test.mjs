// Outfits of review batch A (v0.28; built as trial outfits, promoted to regular for release): each one is in the web
// manifest as a regular outfit (no trial flag), and every role and named clip it can play is its own (missing roles fall back to its own idle — never another outfit's clip).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const manifest = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'manifest.json'), 'utf8'));
const BATCH = { lumei: ['classic'], lulu: ['classic'] };

test('private dog outfits: regular and only dog clips', () => {
  for (const [ch, outfits] of Object.entries(BATCH)) {
    const c = manifest.characters[ch];
    for (const o of outfits) {
      const of = c.outfits[o];
      assert.ok(of, `${ch}/${o} in the manifest`);
      assert.ok(!('trial' in of), `${ch}/${o} is a regular outfit`);
      for (const a of ['idle', 'react', 'happy', 'quiet']) assert.ok(of.actions[a], `${ch}/${o} has its own ${a}`);
      const own = new Set(Object.values(of.actions));
      for (const [other, spec] of Object.entries(c.outfits)) {
        if (other === o) continue;
        // a clip key shared with another outfit would mean the same frames — only the prank clip may be shared
        for (const k of Object.values(spec.actions)) assert.ok(!own.has(k), `${ch}/${o} shares ${k} with ${other}`);
      }
      const allowed = (n) => n.startsWith('dog_');
      for (const n of Object.keys(of.named)) assert.ok(allowed(n), `${ch}/${o} named clip ${n} is drawn in its look`);
    }
  }
});
