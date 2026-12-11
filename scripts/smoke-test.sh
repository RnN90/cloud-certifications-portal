#!/usr/bin/env bash
# Checks a published portal against the build it should contain.
# Usage: scripts/smoke-test.sh https://portal.example.com [dist]
set -euo pipefail
url="${1:?usage: smoke-test.sh URL [dist]}"
url="${url%/}"
dist="${2:-dist}"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

get() { curl --silent --show-error --max-time 20 --dump-header "$tmp/headers" --output "$tmp/body" --write-out '%{http_code}' "$url$1"; }
fail() { echo "✗ $1" >&2; return 1; }

# A new version can take a moment to reach every server.
for attempt in $(seq 1 "${SMOKE_ATTEMPTS:-12}"); do
  if [ "$(get /)" = 200 ] && cmp -s "$tmp/body" "$dist/index.html"; then break; fi
  if [ "$attempt" = "${SMOKE_ATTEMPTS:-12}" ]; then fail "/ does not serve the expected index.html"; fi
  sleep 10
done
echo "✓ / serves this build"

# curl already refused the address if its certificate were invalid or for another name.
if [[ "$url" == https://* ]]; then
  redirect="$(curl --silent --max-time 20 --output /dev/null --write-out '%{http_code} %{redirect_url}' "http://${url#https://}/")"
  [[ "$redirect" =~ ^30[1278]\ https:// ]] || fail "HTTP does not redirect to HTTPS ($redirect)"
  echo "✓ valid certificate, and HTTP redirects to HTTPS"
fi

for header in content-security-policy x-content-type-options strict-transport-security; do
  grep -qi "^$header:" "$tmp/headers" || fail "missing header $header"
done
echo "✓ security headers"

status="$(get "/smoke-test-page-that-does-not-exist")"
[ "$status" = 404 ] || fail "unknown addresses answer $status instead of 404"
cmp -s "$tmp/body" "$dist/404.html" || fail "unknown addresses do not show 404.html"
echo "✓ unknown addresses answer 404 with the portal's page"

count=0
while IFS= read -r file; do
  [ "$(get "/$file")" = 200 ] || fail "/$file is not available"
  cmp -s "$tmp/body" "$dist/$file" || fail "/$file differs from the build"
  count=$((count + 1))
done < <(cd "$dist" && find assets badges fonts robots.txt favicon.svg -type f 2>/dev/null)
echo "✓ $count files match the build"
