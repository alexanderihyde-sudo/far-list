#!/bin/bash
# Publishes The Far List to GitHub Pages under your account.
# Uses the same stored git credential your other repos push with.
set -e
cd "$(dirname "$0")"
TOKEN=$(printf "protocol=https\nhost=github.com\n\n" | git credential fill | awk -F= '/^password=/{print $2}')
USER=alexanderihyde-sudo

echo "→ creating public repo far-list…"
curl -sm 20 -X POST -H "Authorization: token $TOKEN" -H "Accept: application/vnd.github+json" \
  https://api.github.com/user/repos \
  -d '{"name":"far-list","description":"Washington backpacking overnights ranked for clean air — live AQI, 3D trail renders","private":false,"has_issues":false,"has_wiki":false}' \
  | grep -o '"full_name": *"[^"]*"' || true

echo "→ pushing…"
git remote remove origin 2>/dev/null || true
git remote add origin "https://github.com/$USER/far-list.git"
git push -q -u origin main

echo "→ enabling GitHub Pages…"
curl -sm 20 -X POST -H "Authorization: token $TOKEN" -H "Accept: application/vnd.github+json" \
  "https://api.github.com/repos/$USER/far-list/pages" \
  -d '{"source":{"branch":"main","path":"/"}}' >/dev/null || true

echo ""
echo "✓ Done. Your link (live in ~1–2 minutes):"
echo ""
echo "   https://$USER.github.io/far-list/"
echo ""
echo "   Lite/offline edition:  https://$USER.github.io/far-list/lite.html"
