"""List your connected accounts, then check (dry run) a post to all of them.

Python 3.9+, no packages.
Usage: CLIPROUTE_KEY=crk_... python post.py https://example.com/clip.mp4
"""
import json
import os
import sys
import time
import urllib.error
import urllib.request

API = "https://cliproute.com/api/v1"
KEY = os.environ.get("CLIPROUTE_KEY")
if not KEY or len(sys.argv) < 2:
    sys.exit("Usage: CLIPROUTE_KEY=crk_... python post.py <public mp4 url>")
VIDEO_URL = sys.argv[1]


def call(method, path, body=None):
    req = urllib.request.Request(
        API + path,
        method=method,
        data=json.dumps(body).encode() if body is not None else None,
        headers={"Authorization": f"Bearer {KEY}", "Content-Type": "application/json"},
    )
    try:
        with urllib.request.urlopen(req) as res:
            return json.load(res)
    except urllib.error.HTTPError as e:
        sys.exit(f"{e.code} {e.read().decode()}")


accounts = [a for a in call("GET", "/accounts") if a["status"] == "ok"]
print("Posting to:", ", ".join(f"{a['platform']} {a['name']}" for a in accounts))

title = "The best play of the night"
targets = []
for a in accounts:
    t = {"account_id": a["id"]}
    if a["platform"] == "youtube":
        t["title"] = title
    else:
        t["caption"] = f"{title} #gaming"
    if a["platform"] in ("youtube", "tiktok"):
        t["privacy"] = "public"
    targets.append(t)

result = call("POST", "/posts", {
    "external_id": f"example-{int(time.time())}",
    "dry_run": True,  # remove to really post
    # "scheduled_at": "2026-12-24T18:00:00+01:00",  # leave out to post now
    "media": [{"url": VIDEO_URL, "type": "video"}],
    "targets": targets,
})
print(json.dumps(result, indent=2))
