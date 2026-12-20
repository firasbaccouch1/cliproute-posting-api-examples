// List your connected accounts, then check (dry run) a post to all of them.
// Node.js 18+, no packages.
// Usage: CLIPROUTE_KEY=crk_... node post.mjs https://example.com/clip.mp4

const API = 'https://cliproute.com/api/v1';
const key = process.env.CLIPROUTE_KEY;
const videoUrl = process.argv[2];
if (!key || !videoUrl) {
  console.error('Usage: CLIPROUTE_KEY=crk_... node post.mjs <public mp4 url>');
  process.exit(1);
}

async function call(method, path, body) {
  const res = await fetch(API + path, {
    method,
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`${res.status} ${JSON.stringify(data, null, 2)}`);
  return data;
}

const accounts = (await call('GET', '/accounts')).filter(a => a.status === 'ok');
console.log('Posting to:', accounts.map(a => `${a.platform} ${a.name}`).join(', '));

const title = 'The best play of the night';
const targets = accounts.map(a => ({
  account_id: a.id,
  privacy: a.platform === 'youtube' || a.platform === 'tiktok' ? 'public' : undefined,
  ...(a.platform === 'youtube' ? { title } : { caption: `${title} #gaming` }),
}));

const result = await call('POST', '/posts', {
  external_id: `example-${Date.now()}`,
  dry_run: true, // remove to really post
  // scheduled_at: '2026-12-24T18:00:00+01:00', // leave out to post now
  media: [{ url: videoUrl, type: 'video' }],
  targets,
});
console.log(JSON.stringify(result, null, 2));
