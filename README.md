# ClipRoute Posting API examples

Post one video to YouTube Shorts, TikTok, Instagram Reels and Facebook with one API call.

These are small, working examples for the [ClipRoute Posting API](https://cliproute.com/docs/api). You send a video URL and the text for each platform. ClipRoute checks everything up front, publishes at the time you choose through the platforms' official APIs and tells you how it went.

Prefer a form? The free [post builder](https://cliproute.com/tools/social-media-posting-api) writes the request for you.

## Before you start

1. Make a [ClipRoute](https://cliproute.com) account. The API is in every plan and in the 7-day free trial (no card).
2. Connect your YouTube, TikTok, Instagram or Facebook accounts under **Posting accounts**.
3. Create a key under **Settings → API**. It starts with `crk_` and is shown once.

```bash
export CLIPROUTE_KEY=crk_your_key
```

## Examples

| Folder | What it does |
|---|---|
| [curl](curl/post.sh) | List accounts, then schedule a post |
| [node](node/post.mjs) | Same in Node.js 18+ (no packages) |
| [python](python/post.py) | Same in Python 3.9+ (no packages) |
| [webhooks](webhooks/server.mjs) | Receive status updates and check the signature |

Every example sends `"dry_run": true` first, so you can see what would be posted without posting anything. Remove it when the output looks right.

## Good to know

- **Idempotent:** send your own `external_id` and a retried request never makes a second post.
- **Per-platform text:** each target has its own `title`, `caption`, `privacy` and platform options.
- **Daily cap:** each account posts at most 3 times a day (in your ClipRoute timezone), shared with posts made in the app.
- **Media by URL:** send a public `https://` link, or upload the file first with `POST /uploads`.

Full reference: https://cliproute.com/docs/api

## License

MIT
