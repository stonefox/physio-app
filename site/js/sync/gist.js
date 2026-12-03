// GitHub Gist sync. The token is passed in by the caller and never logged or stored here.
//
// Safety against races: two devices could PATCH at nearly the same moment, and the later
// write could drop the other device's newest events from the gist. Nothing is lost, though:
// that device still has them locally and merges them back on its next sync (union by id).

import { merge, sanitize, sameDoc } from '../core/merge.js';
import { emptyDoc } from '../core/events.js';

export const FILENAME = 'core-hips-data.json';
const API = 'https://api.github.com';

export class SyncError extends Error {
  constructor(kind, message, status) {
    super(message);
    this.kind = kind; // 'auth' | 'missing' | 'offline' | 'rate' | 'bad-data' | 'http'
    this.status = status;
  }
}

async function call(token, path, { method = 'GET', body, fetchImpl = fetch } = {}) {
  let res;
  try {
    res = await fetchImpl(API + path, {
      method,
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token}`,
        'X-GitHub-Api-Version': '2022-11-28',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      cache: 'no-store',
    });
  } catch {
    throw new SyncError('offline', "Can't reach GitHub — you look offline. Your data is safe on this device and will sync later.");
  }
  if (res.status === 401) throw new SyncError('auth', 'GitHub rejected the token (wrong, revoked or expired). Make a new one in Settings.', 401);
  if (res.status === 404) throw new SyncError('missing', "Gist not found — it may have been deleted, or the token can't see it.", 404);
  if (res.status === 403 || res.status === 429) throw new SyncError('rate', 'GitHub says slow down (rate limit). Try again in a few minutes.', res.status);
  if (!res.ok) throw new SyncError('http', `GitHub error ${res.status}.`, res.status);
  return res.json();
}

async function readFile(gist, fetchImpl) {
  const f = gist.files?.[FILENAME];
  if (!f) throw new SyncError('bad-data', `The gist has no ${FILENAME} file.`);
  let text = f.content;
  if (f.truncated && f.raw_url) text = await (await fetchImpl(f.raw_url, { cache: 'no-store' })).text();
  try {
    return JSON.parse(text);
  } catch {
    throw new SyncError('bad-data', "The gist's data file isn't valid JSON.");
  }
}

const payload = doc => ({ files: { [FILENAME]: { content: JSON.stringify(sanitize(doc), null, 1) } } });

export async function createGist(token, doc, { fetchImpl = fetch } = {}) {
  const g = await call(token, '/gists', {
    method: 'POST',
    body: { description: 'Core & Hips — exercise log (secret gist)', public: false, ...payload(doc) },
    fetchImpl,
  });
  return g.id;
}

/**
 * Pull, merge, push if changed.
 * @returns {Promise<{ doc, gistId, pushed: boolean, created: boolean }>}
 */
export async function syncWithGist({ token, gistId, local, fetchImpl = fetch }) {
  if (!token) throw new SyncError('auth', 'Add a GitHub token in Settings to sync.');
  if (!gistId) {
    const id = await createGist(token, local, { fetchImpl });
    return { doc: sanitize(local), gistId: id, pushed: true, created: true };
  }
  const gist = await call(token, `/gists/${encodeURIComponent(gistId)}`, { fetchImpl });
  const remote = await readFile(gist, fetchImpl);
  const merged = merge(local || emptyDoc(), remote);
  let pushed = false;
  if (!sameDoc(merged, sanitize(remote))) {
    await call(token, `/gists/${encodeURIComponent(gistId)}`, { method: 'PATCH', body: payload(merged), fetchImpl });
    pushed = true;
  }
  return { doc: merged, gistId, pushed, created: false };
}
