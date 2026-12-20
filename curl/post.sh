#!/usr/bin/env bash
# List your connected accounts, then check (dry run) a post to two of them.
# Usage: CLIPROUTE_KEY=crk_... ./post.sh acc_12 acc_15 https://example.com/clip.mp4
set -euo pipefail

API=https://cliproute.com/api/v1
YT=${1:?first argument: a YouTube account id from GET /accounts}
TT=${2:?second argument: a TikTok account id}
VIDEO=${3:?third argument: a public https link to an mp4}

echo "Your accounts:"
curl -s "$API/accounts" -H "Authorization: Bearer $CLIPROUTE_KEY"
echo

curl -s "$API/posts" \
  -H "Authorization: Bearer $CLIPROUTE_KEY" \
  -H "Content-Type: application/json" \
  -d "{
    \"external_id\": \"example-$(date +%s)\",
    \"dry_run\": true,
    \"media\": [{ \"url\": \"$VIDEO\", \"type\": \"video\" }],
    \"targets\": [
      { \"account_id\": \"$YT\", \"title\": \"The best play of the night\", \"privacy\": \"public\" },
      { \"account_id\": \"$TT\", \"caption\": \"The best play of the night #gaming\", \"privacy\": \"public\" }
    ]
  }"
echo
