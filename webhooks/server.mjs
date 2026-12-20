// Receive ClipRoute webhooks and check the signature. Node.js 18+, no packages.
// Usage: CLIPROUTE_WEBHOOK_SECRET=whsec_... node server.mjs
// Then set https://your-host/cliproute as the webhook URL in Settings -> API and press "Send test".
import crypto from 'node:crypto';
import http from 'node:http';

const secret = process.env.CLIPROUTE_WEBHOOK_SECRET;
if (!secret) {
  console.error('Set CLIPROUTE_WEBHOOK_SECRET');
  process.exit(1);
}

function verify(rawBody, header) {
  const expected = 'sha256=' + crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  return typeof header === 'string' && header.length === expected.length
    && crypto.timingSafeEqual(Buffer.from(header), Buffer.from(expected));
}

http.createServer((req, res) => {
  if (req.method !== 'POST' || req.url !== '/cliproute') { res.writeHead(404).end(); return; }
  const chunks = [];
  req.on('data', c => chunks.push(c));
  req.on('end', () => {
    const raw = Buffer.concat(chunks);
    // Check against the raw body, before parsing the JSON.
    if (!verify(raw, req.headers['x-cliproute-signature'])) { res.writeHead(401).end(); return; }
    const event = JSON.parse(raw.toString('utf8'));
    if (event.event === 'post.target_updated') {
      const t = event.targets.find(x => x.account_id === event.changed_account_id);
      console.log(`${event.id} ${t.platform}: ${t.status}${t.post_url ? ' ' + t.post_url : ''}${t.error ? ' ' + t.error.message : ''}`);
    } else {
      console.log(event.event);
    }
    res.writeHead(200).end('ok'); // answer within 10 seconds
  });
}).listen(3000, () => console.log('Listening on http://localhost:3000/cliproute'));
