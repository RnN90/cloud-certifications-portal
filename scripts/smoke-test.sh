#!/usr/bin/env bash
# Checks a published portal against the build it should contain.
# Supports Azure Static Web Apps native hostnames with a Default Custom Domain (HTTP 301),
# direct Azure origin checks (--connect-to), and public custom domains.
#
# Usage:
#   scripts/smoke-test.sh URL [dist] [--expected-url URL] [--connect-to HOST:PORT:TARGET:PORT] [--require-cloudflare]
set -euo pipefail

usage() {
  cat <<'TEXT'
Usage: scripts/smoke-test.sh URL [dist] [--expected-url URL] [--connect-to MAP] [--require-cloudflare]
TEXT
}

url=""
dist="dist"
expected_url=""
connect_to=""
require_cloudflare=false

while [ $# -gt 0 ]; do
  case "$1" in
    --expected-url) expected_url="${2:?--expected-url requires a value}"; shift 2 ;;
    --connect-to) connect_to="${2:?--connect-to requires a value}"; shift 2 ;;
    --require-cloudflare) require_cloudflare=true; shift ;;
    -h | --help) usage; exit 0 ;;
    -*)
      echo "✗ unknown option $1" >&2
      usage >&2
      exit 1
      ;;
    *)
      if [ -z "$url" ]; then
        url="$1"
      elif [ "$dist" = "dist" ]; then
        dist="$1"
      else
        echo "✗ unexpected argument $1" >&2
        usage >&2
        exit 1
      fi
      shift
      ;;
  esac
done

[ -n "$url" ] || { usage >&2; exit 1; }
url="${url%/}"
expected_url="${expected_url%/}"

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

curl_args=(--silent --show-error --max-time 20)
if [ -n "$connect_to" ]; then
  curl_args+=(--connect-to "$connect_to")
fi

get_from() {
  local base="$1"
  local path="$2"
  curl "${curl_args[@]}" --dump-header "$tmp/headers" --output "$tmp/body" --write-out '%{http_code}' "$base$path"
}

get() {
  get_from "$url" "$1"
}

fail() {
  echo "✗ $1" >&2
  return 1
}

extract_header() {
  local name="$1"
  local file="$2"
  awk -F': *' -v key="$(echo "$name" | tr '[:upper:]' '[:lower:]')" '
    {
      k = tolower($1)
      if (k == key) {
        sub(/^[^:]+:[[:space:]]*/, "", $0)
        gsub(/\r$/, "", $0)
        val = $0
      }
    }
    END { print val }
  ' "$file"
}

check_security_headers() {
  local file="$1"
  for header in content-security-policy x-content-type-options strict-transport-security; do
    grep -qi "^$header:" "$file" || fail "missing header $header"
  done
  echo "✓ security headers"
}

check_served_portal() {
  local target_url="$1"

  if [[ "$target_url" == https://* ]] && [ -z "$connect_to" ]; then
    local redirect
    redirect="$(curl "${curl_args[@]}" --output /dev/null --write-out '%{http_code} %{redirect_url}' "http://${target_url#https://}/")"
    [[ "$redirect" =~ ^30[1278]\ https:// ]] || fail "HTTP does not redirect to HTTPS ($redirect)"
    echo "✓ valid certificate, and HTTP redirects to HTTPS"
  fi

  check_security_headers "$tmp/headers"

  if [ "$require_cloudflare" = true ]; then
    local server cf_ray
    server="$(extract_header "server" "$tmp/headers")"
    cf_ray="$(extract_header "cf-ray" "$tmp/headers")"
    [ "$(echo "$server" | tr '[:upper:]' '[:lower:]')" = "cloudflare" ] || fail "expected Cloudflare server header, got '$server'"
    [ -n "$cf_ray" ] || fail "missing cf-ray header"
    echo "✓ Cloudflare proxy verified ($cf_ray)"
  fi

  local status
  status="$(get_from "$target_url" "/smoke-test-page-that-does-not-exist")"
  [ "$status" = 404 ] || fail "unknown addresses answer $status instead of 404"
  cmp -s "$tmp/body" "$dist/404.html" || fail "unknown addresses do not show 404.html"
  echo "✓ unknown addresses answer 404 with the portal's page"

  local count=0 file server_hdr
  server_hdr="$(extract_header "server" "$tmp/headers" | tr '[:upper:]' '[:lower:]')"
  while IFS= read -r file; do
    [ "$(get_from "$target_url" "/$file")" = 200 ] || fail "/$file is not available"
    if [ "$file" = "robots.txt" ] && [ "$server_hdr" = "cloudflare" ] && grep -qF "# END Cloudflare Managed Content" "$tmp/body"; then
      local expected_lines
      expected_lines="$(wc -l < "$dist/$file")"
      tail -n "$expected_lines" "$tmp/body" | cmp -s - "$dist/$file" || fail "/$file portal rules differ from the build"
    else
      cmp -s "$tmp/body" "$dist/$file" || fail "/$file differs from the build"
    fi
    count=$((count + 1))
  done < <(cd "$dist" && find assets badges fonts robots.txt favicon.svg -type f 2>/dev/null)
  echo "✓ $count files match the build"
}

root_status=""
for attempt in $(seq 1 "${SMOKE_ATTEMPTS:-12}"); do
  root_status="$(get /)"
  if [ "$root_status" = 200 ] && cmp -s "$tmp/body" "$dist/index.html"; then
    break
  fi
  if [ "$root_status" = 301 ] && [ -n "$expected_url" ] && [ "$url" != "$expected_url" ]; then
    break
  fi
  if [ "$attempt" = "${SMOKE_ATTEMPTS:-12}" ]; then
    fail "/ does not serve the expected index.html (last HTTP $root_status)"
  fi
  sleep "${SMOKE_SLEEP:-10}"
done

if [ "$root_status" = 200 ]; then
  cmp -s "$tmp/body" "$dist/index.html" || fail "/ does not serve the expected index.html"
  echo "✓ / serves this build"
  check_served_portal "$url"
  exit 0
fi

if [ "$root_status" = 301 ] && [ -n "$expected_url" ] && [ "$url" != "$expected_url" ]; then
  location="$(extract_header "location" "$tmp/headers")"
  [ -n "$location" ] || fail "HTTP 301 missing Location header"
  [[ "$location" == https://* ]] || fail "HTTP 301 redirects to insecure or invalid Location ($location)"
  [ "$location" = "$expected_url/" ] || fail "HTTP 301 Location '$location' does not match expected '$expected_url/'"
  echo "✓ / redirects via HTTP 301 to $location"

  check_security_headers "$tmp/headers"

  # Verify path and query string preservation without following loops.
  probe_path="/smoke-test-path?a=1&b=2"
  probe_status="$(get "$probe_path")"
  [ "$probe_status" = 301 ] || fail "$probe_path answered $probe_status instead of 301"
  probe_location="$(extract_header "location" "$tmp/headers")"
  [ "$probe_location" = "$expected_url$probe_path" ] || fail "HTTP 301 did not preserve path and query ($probe_location)"
  echo "✓ HTTP 301 preserves path and query string"

  # Verify the redirect target directly without loops (max-redirs 0).
  dest_status="$(curl "${curl_args[@]}" --max-redirs 0 --dump-header "$tmp/headers" --output "$tmp/body" --write-out '%{http_code}' "$location")"
  [ "$dest_status" = 200 ] || fail "redirect target $location answered $dest_status instead of 200"
  cmp -s "$tmp/body" "$dist/index.html" || fail "redirect target $location does not serve the expected index.html"
  echo "✓ redirect target $location serves this build"
  exit 0
fi

fail "/ answered HTTP $root_status instead of expected 200 (or 301 to configured --expected-url)"
