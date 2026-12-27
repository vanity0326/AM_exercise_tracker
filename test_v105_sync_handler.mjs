import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = path.dirname(new URL(import.meta.url).pathname);
const source = fs.readFileSync(path.join(root, 'netlify/functions/data.mjs'), 'utf8');
async function loadHandler(fakeStore) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'tracker-sync-'));
  const moduleSource = source.replace('import { getStore } from "@netlify/blobs";', `const getStore = () => globalThis.__fakeStore;`);
  const file = path.join(temp, 'data.mjs');
  fs.writeFileSync(file, moduleSource);
  globalThis.__fakeStore = fakeStore;
  const mod = await import(pathToFileURL(file).href + `?t=${Math.random()}`);
  return mod.default;
}
const payload = { library:{}, logs:{'2026-12-26':{plan:{primary:'cardio'}}}, bank:{}, classes:[], marathon:null };

// SDK/runtime returns undefined from setJSON, but the strong read confirms the exact write.
{
  let stored = null; let etag = null;
  const store = {
    async getWithMetadata() { return stored ? {data:stored, etag} : null; },
    async setJSON(_key, value) { stored = structuredClone(value); etag = 'etag-1'; return undefined; },
    async get() { return stored; },
  };
  const handler = await loadHandler(store);
  const response = await handler(new Request('https://example.test/api/data', {method:'PUT', headers:{'content-type':'application/json'}, body:JSON.stringify(payload)}));
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.syncVerified, true);
  assert.deepEqual(body.logs, payload.logs);
}

// A conditional conflict retries, then verifies the later write.
{
  let stored = null; let etag = null; let calls = 0;
  const store = {
    async getWithMetadata() { return stored ? {data:stored, etag} : null; },
    async setJSON(_key, value, options) {
      calls++;
      if (calls === 1) { stored = {library:{},logs:{},bank:{},classes:[]}; etag = 'other-writer'; return {modified:false}; }
      stored = structuredClone(value); etag = 'etag-2'; return {modified:true, etag};
    },
  };
  const handler = await loadHandler(store);
  const response = await handler(new Request('https://example.test/api/data', {method:'PUT', headers:{'content-type':'application/json'}, body:JSON.stringify(payload)}));
  assert.equal(response.status, 200);
  assert.equal(calls, 2);
}

// A write that does not land is never acknowledged as synced.
{
  const store = {
    async getWithMetadata() { return null; },
    async setJSON() { return undefined; },
  };
  const handler = await loadHandler(store);
  const response = await handler(new Request('https://example.test/api/data', {method:'PUT', headers:{'content-type':'application/json'}, body:JSON.stringify(payload)}));
  assert.equal(response.status, 503);
}

console.log('v105 sync handler tests passed: undefined result read-back, conditional conflict retry, failed write rejection');
