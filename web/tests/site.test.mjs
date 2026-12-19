import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const root = new URL("../../", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8");

test("site: own Firebase Hosting deploy stages static files with matching CSP headers", () => {
  const lib = read("scripts/lib/web_build.sh");
  const csp = lib.match(/^WEB_CSP="([^"]+)"/m)[1];
  const meta = read("web/index.html").match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1];
  assert.equal(meta.replace(" http://127.0.0.1:* http://localhost:* ws://127.0.0.1:* ws://localhost:*", "") + "; frame-ancestors 'none'", csp);
  assert.match(lib, /--exclude tests\//);
  assert.match(lib, /--exclude 'js\/ui\/dev\/'/);
  const deploy = read("scripts/deploy_web.sh");
  assert.match(deploy, /source scripts\/lib\/web_build\.sh/);
  assert.match(deploy, /web_stage "\$STAGE\/public"/);
  assert.match(deploy, /--dry-run/);
  assert.match(deploy, /deploy --only hosting/);
});
