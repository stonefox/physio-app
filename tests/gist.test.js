import { test } from 'node:test';
import assert from 'node:assert/strict';
import { syncWithGist, FILENAME } from '../site/js/sync/gist.js';
import { emptyDoc, addEvent, setSetting } from '../site/js/core/events.js';
import { session } from './helpers.js';

function fakeGitHub({ status } = {}) {
  const store = {};
  const calls = [];
  const fetchImpl = async (url, opts) => {
    calls.push({ url, method: opts.method, auth: opts.headers?.Authorization });
    if (status) return { ok: false, status };
    const id = url.split('/gists/')[1];
    if (opts.method === 'POST') {
      store.g1 = JSON.parse(opts.body).files[FILENAME].content;
      return { ok: true, status: 201, json: async () => ({ id: 'g1' }) };
    }
    if (!store[id]) return { ok: false, status: 404 };
    if (opts.method === 'PATCH') {
      store[id] = JSON.parse(opts.body).files[FILENAME].content;
      return { ok: true, status: 200, json: async () => ({}) };
    }
    return { ok: true, status: 200, json: async () => ({ files: { [FILENAME]: { content: store[id] } } }) };
  };
  return { fetchImpl, store, calls };
}

test('first sync creates a secret gist; second device converges', async () => {
  const gh = fakeGitHub();
  const phone = addEvent(emptyDoc(), session('2026-12-01', { id: 'p1' }));
  const r1 = await syncWithGist({ token: 't', gistId: null, local: phone, fetchImpl: gh.fetchImpl });
  assert.equal(r1.created, true);
  assert.equal(r1.gistId, 'g1');

  const laptop = addEvent(emptyDoc(), session('2026-12-02', { id: 'l1' }));
  const r2 = await syncWithGist({ token: 't', gistId: 'g1', local: laptop, fetchImpl: gh.fetchImpl });
  assert.deepEqual(Object.keys(r2.doc.events).sort(), ['l1', 'p1']);
  assert.equal(r2.pushed, true);

  const r3 = await syncWithGist({ token: 't', gistId: 'g1', local: r1.doc, fetchImpl: gh.fetchImpl });
  assert.deepEqual(Object.keys(r3.doc.events).sort(), ['l1', 'p1']);
  assert.equal(r3.pushed, false, 'nothing new to push');
});

test('token never lands in the gist content', async () => {
  const gh = fakeGitHub();
  const doc = setSetting(emptyDoc(), 'githubToken', 'github_pat_SHOULD_NOT_LEAK');
  await syncWithGist({ token: 'github_pat_SHOULD_NOT_LEAK', gistId: null, local: doc, fetchImpl: gh.fetchImpl });
  assert.ok(!gh.store.g1.includes('SHOULD_NOT_LEAK'));
});

test('401, 404 and offline map to clear error kinds', async () => {
  for (const [status, kind] of [[401, 'auth'], [404, 'missing'], [403, 'rate']]) {
    await assert.rejects(syncWithGist({ token: 't', gistId: 'x', local: emptyDoc(), fetchImpl: fakeGitHub({ status }).fetchImpl }), e => e.kind === kind);
  }
  const offline = async () => { throw new TypeError('Failed to fetch'); };
  await assert.rejects(syncWithGist({ token: 't', gistId: 'x', local: emptyDoc(), fetchImpl: offline }), e => e.kind === 'offline');
});
