#!/usr/bin/env bash
# Print the state of the alleviate-web EC2 origin. Changes nothing on it.
#
# Why this exists: the deploy log shows the build, but not the server it ran
# on - its CPU, memory, Node and sharp versions, service settings, or the app's
# own log. On 2026-10-12 one image (an AVIF copy of cond-knee-osteoarthritis at
# 640px) hung on the origin, also after a fresh restart, while the same encode
# took 0.2 s on a laptop. The answer was on the server and nowhere else.
#
# The two image probes ask the app for an image copy, which the app may then
# store in its image cache. That is the one write, and a normal visit does the
# same. The app's env file is never printed: it holds secrets. The booking
# section prints only whether each setting is there, and how many leads the
# local file and the database hold - never a value, never a lead.
#
# Usage: scripts/diagnose.sh [path-to-pem]
set -euo pipefail

PEM="${1:-hni-atlas-ap-south-1.pem}"
HOST="ec2-user@3.7.246.242"
SSH="ssh -i $PEM -o StrictHostKeyChecking=no -o BatchMode=yes"

$SSH "$HOST" 'sudo bash -s' <<'REMOTE'
set -uo pipefail
section() { printf '\n==> %s\n' "$1"; }

section "machine"
uname -a
grep -E '^(PRETTY_NAME|VERSION_ID)=' /etc/os-release
echo "cpus: $(nproc)   $(grep -m1 'model name' /proc/cpuinfo)"
echo "simd: $(grep -m1 -oE '\b(avx512f|avx2|avx|sse4_2)\b' /proc/cpuinfo | sort -u | tr '\n' ' ')"
free -m
df -h / /root 2>/dev/null | sort -u
uptime

# What fills the disk. -x stays on the root disk, so /proc and /sys are skipped.
section "disk use, largest folders"
du -xh --max-depth=1 / 2>/dev/null | sort -rh | head -12
echo
du -xh --max-depth=2 /root /var /usr /home /opt /tmp 2>/dev/null | sort -rh | head -30
echo
swapon --show 2>/dev/null
journalctl --disk-usage 2>/dev/null

section "versions"
echo "node $(node -v 2>&1)   npm $(npm -v 2>&1)"
cd /root
node -e 'const s = require("sharp"); console.log("sharp", s.versions.sharp, "vips", s.versions.vips, "aom", s.versions.aom || "-", "heif", s.versions.heif || "-")' 2>&1
node -e 'console.log("next", require("next/package.json").version)' 2>&1

section "service"
systemctl cat alleviate.service 2>&1
systemctl show alleviate.service -p ActiveState,SubState,ActiveEnterTimestamp,NRestarts,MemoryCurrent,MemoryPeak,CPUUsageNSec 2>&1
ps -o pid,ppid,etime,pcpu,pmem,rss,cmd -C node 2>&1

section "image cache"
if [ -d .next/cache/images ]; then
  echo "entries: $(ls .next/cache/images | wc -l)   size: $(du -sh .next/cache/images | cut -f1)"
else
  echo "no .next/cache/images"
fi

section "image probes, straight to the app on :3000 (30 s limit each)"
probe() {
  curl -s -o /dev/null -m 30 -H 'Accept: image/avif,image/webp,*/*' \
    -w "%{http_code} %{content_type} %{time_total}s  $1\n" "http://127.0.0.1:3000/_next/image/?$1" \
    || echo "timed out  $1"
}
probe 'url=%2Fimages%2Fcond-knee-bursitis.webp&w=640&q=75'
probe 'url=%2Fimages%2Fcond-knee-osteoarthritis.webp&w=640&q=75'
ps -eo pid,etime,pcpu,pmem,rss,nlwp,cmd | grep -E '[n]ext|[n]pm start' 2>&1

# The same encode the app does (next/dist/server/image-optimizer.js: resize,
# then avif at quality - 20, effort 3), but in its own process and in memory.
# A hang here is the encoder on this machine. A fast result here, beside a
# hang in the probe above, points at the app and not the encoder.
section "AVIF encode outside the app (60 s limit each)"
for img in cond-knee-bursitis.webp cond-knee-osteoarthritis.webp; do
  timeout 60 node -e '
    const sharp = require("sharp"), t = Date.now();
    sharp(process.argv[1]).rotate().resize(640, undefined, { withoutEnlargement: true })
      .avif({ quality: 55, effort: 3 }).toBuffer()
      .then((b) => console.log("ok", b.length, "bytes", Date.now() - t, "ms", process.argv[1]))
      .catch((e) => console.log("error", e.message, process.argv[1]));
  ' "public/images/$img" || echo "timed out or failed (exit $?)  public/images/$img"
done

section "nginx"
nginx -T 2>/dev/null | grep -vE 'ssl_certificate_key|password|secret' | grep -E 'server_name|listen|proxy_(pass|read_timeout|connect_timeout|send_timeout|buffering)|client_max_body_size|worker_' || echo "nginx -T failed"

# Where the booking route sends a lead (app/api/book/route.ts). Next reads
# these from /root/.env* at start, so a file that sets the name is the answer.
section "booking settings (names only)"
ls -l /root/.env* 2>/dev/null | awk '{print $1, $3, $NF}' || true
for name in BOOKING_WEBHOOK_URL ADMIN_PASSWORD_SHA256 LEAD_FILE LEAD_DB; do
  where=$(grep -lE "^[[:space:]]*(export[[:space:]]+)?${name}=[^[:space:]]" /root/.env* 2>/dev/null | tr '\n' ' ')
  echo "${name}: ${where:-not set}"
done

section "local lead file (count only)"
f=/var/lib/alleviate/leads.jsonl
if [ -f "$f" ]; then
  echo "$(wc -l < "$f") leads, mode $(stat -c '%a %U' "$f"), last write $(stat -c '%y' "$f")"
else
  echo "no $f yet (it appears with the first lead after the deploy)"
fi

section "lead database (counts only)"
# The native module loads only when the app first opens the database, so a
# broken binary shows up nowhere else until a lead fails to save.
cd /root && timeout 30 node -e 'new (require("better-sqlite3"))(":memory:"); console.log("better-sqlite3", require("better-sqlite3/package.json").version, "loads")' 2>&1 | tail -1
db=/var/lib/alleviate/leads.db
if [ -f "$db" ]; then
  echo "mode $(stat -c '%a %U' "$db"), size $(du -h "$db" | cut -f1)"
  cd /root && timeout 30 node -e '
    const db = new (require("better-sqlite3"))(process.argv[1], { readonly: true, fileMustExist: true });
    const r = db.prepare("SELECT COUNT(*) AS leads, MAX(received_at) AS newest, SUM(crm_ok = 1) AS sent, SUM(crm_ok = 0) AS failed, SUM(crm_ok IS NULL) AS not_recorded FROM leads").get();
    console.log(Object.entries(r).map(([k, v]) => k + " " + v).join(", "));
  ' "$db" 2>&1 || echo "could not read it"
else
  echo "no $db yet (the app makes it at the first lead or the first dashboard visit)"
fi

section "booking log, last 7 days"
# Each line carries a lead id and a reason, no patient data. No line for a lead
# means both copies and the hand-off worked.
journalctl -u alleviate.service --since '-7 days' --no-pager 2>/dev/null | grep -E '\[(book|lead)\]' | tail -100 || true

section "app log, last 300 lines"
journalctl -u alleviate.service -n 300 --no-pager 2>&1

section "kernel: out-of-memory kills, last 7 days"
journalctl -k --since '-7 days' --no-pager 2>/dev/null | grep -iE 'out of memory|oom-kill|killed process' | tail -20 || true
REMOTE
