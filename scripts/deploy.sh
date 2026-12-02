#!/usr/bin/env bash
# Deploy to the alleviate-web EC2 origin.
#
# Why this exists rather than a bare `rsync && npm run build`:
#
# Cloudflare caches the HTML, and every build mints new content-hashed chunk
# names while `next build` wipes the old ones. Any visitor still holding cached
# HTML then requests a chunk that no longer exists -> 404 -> ChunkLoadError ->
# React cannot hydrate -> white "Application error" screen. That is a real
# outage for anyone on a stale edge node, and it lasts until their HTML expires.
#
# So the previous build's static assets are retained and merged back in after
# the new build. Old HTML keeps resolving its chunks, new HTML uses the new
# ones, and the two coexist until the CDN copies age out. Costs a few MB.
#
# Usage: scripts/deploy.sh [path-to-pem]
set -euo pipefail

PEM="${1:-hni-atlas-ap-south-1.pem}"
HOST="ec2-user@3.7.246.242"
SSH="ssh -i $PEM -o StrictHostKeyChecking=no -o BatchMode=yes"

echo "==> syncing source"
rsync -az --delete -e "$SSH" --rsync-path="sudo rsync" \
  --exclude='/.next' --exclude='node_modules' --exclude='/.git' \
  --exclude='*.pem' --exclude='/.claude' --exclude='tsconfig.tsbuildinfo' \
  app components data lib types public restructure-lp README.md next.config.mjs package.json \
  package-lock.json postcss.config.mjs tailwind.config.ts tsconfig.json \
  netlify.toml playwright.config.ts tests docs resources scripts \
  "$HOST":/root/

echo "==> building on origin (retaining previous chunks)"
$SSH "$HOST" 'sudo bash -s' <<'REMOTE'
set -euo pipefail
cd /root

# Snapshot the outgoing build's static assets before next build deletes them.
mkdir -p /root/.next-static-keep
[ -d .next/static ] && cp -rn .next/static/. /root/.next-static-keep/ 2>/dev/null || true

# Do NOT wipe .next/cache/images on every deploy. Next image cache retains optimized
# AVIF/WebP binaries and purges stale items by age; deleting it forces slow on-demand Sharp
# re-encoding on the origin CPU (1-2s latency per image on cold hit).
# Installs what package-lock.json added since the last deploy (better-sqlite3
# downloads its prebuilt binary for this Node here). Not `npm ci`: that empties
# node_modules first, under the app that is still running from it.
#
# This box has no compiler, so a native package must ship a binary for its
# Node (20). better-sqlite3 is pinned to 12.9.0 for that: 12.10 dropped the
# Node 20 binaries, and the install fell back to a build that cannot run here.
npm install --no-audit --no-fund
npm run build

# Merge retained assets back. -n means never clobber the new build's files.
cp -rn /root/.next-static-keep/. .next/static/ 2>/dev/null || true
cp -rn .next/static/. /root/.next-static-keep/ 2>/dev/null || true

# Keep the retention dir from growing without bound.
find /root/.next-static-keep -type f -mtime +14 -delete 2>/dev/null || true

chown -R root:root /root/app /root/components /root/data /root/lib /root/public
systemctl restart alleviate.service
REMOTE

sleep 8
echo "==> health"
$SSH "$HOST" 'systemctl is-active alleviate.service'
curl -s -o /dev/null -w "   origin via CDN: %{http_code}\n" --max-time 60 \
  "https://new.alleviatepainclinic.com/?cb=$RANDOM"

echo "==> campaign landing pages, on both hostnames"
# The /lp/* pages are reachable on two hostnames off this one origin:
# new.alleviatepainclinic.com directly, and alleviatepainclinic.com through the
# Worker in workers/lp-proxy.js. One deploy serves both - there is no second
# target.
#
# The catch is that the main domain only forwards the paths that Worker claims;
# everything else there still belongs to WordPress. So a page that starts
# pulling from a prefix the Worker doesn't cover breaks on the main domain while
# looking perfect on new.*, which is not a thing anyone would think to check.
# This flags it at deploy time instead.
# Canonical form: next.config sets trailingSlash, so the slashless URL 308s.
LP_PATH="/lp/knee-pain/"
ROUTED='^/(_next|images)/$'   # keep in step with workers/lp-proxy.js

lp_html=$(curl -s --max-time 60 "https://new.alleviatepainclinic.com$LP_PATH" || true)
if [ -z "$lp_html" ]; then
  echo "   !! could not fetch $LP_PATH to check its asset prefixes"
else
  unrouted=$(printf '%s' "$lp_html" \
    | grep -oE '(src|href)="/[^"]*"' | sed 's/.*="//; s/"//' \
    | grep -oE '^/[^/]+/' | sort -u | grep -vE "$ROUTED" || true)
  if [ -n "$unrouted" ]; then
    echo "   !! these prefixes are NOT claimed by the Worker - they will 404 on"
    echo "      alleviatepainclinic.com while working fine on new.*:"
    printf '        %s\n' $unrouted
  else
    echo "   asset prefixes: all covered by the Worker"
  fi
fi

for host in new.alleviatepainclinic.com alleviatepainclinic.com; do
  code=$(curl -s -o /dev/null -w "%{http_code}" --max-time 60 "https://$host$LP_PATH?cb=$RANDOM")
  case "$code" in
    200) note="ok" ;;
    404|301|302|308) note="not routed - check the Worker routes in Cloudflare" ;;
    526|525) note="TLS to origin failed - check the origin certificate" ;;
    *)   note="unexpected" ;;
  esac
  printf "   %-32s %s  %s\n" "$host" "$code" "$note"
done

echo "==> warming critical hero images in CDN and origin cache"
for slug in shoulder-pain knee-pain back-and-spine-pain neck-pain; do
  for w in 1200 640; do
    curl -s -o /dev/null -m 15 -H "Accept: image/avif,image/webp,*/*" \
      "https://new.alleviatepainclinic.com/_next/image/?url=%2Fimages%2Flanding%2F${slug}%2Fhero-desktop.jpg&w=${w}&q=75" || true
  done
done
echo "   warmed"

echo
echo "!! Purge the Cloudflare cache now — HTML cached before the s-maxage fix"
echo "   still carries a 1-year TTL and will serve stale chunk references."
echo "   Both hostnames share the one zone, so 'Purge Everything' covers both."
