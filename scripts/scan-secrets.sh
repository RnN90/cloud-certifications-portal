#!/usr/bin/env bash
# Scans the commits that are not in origin/main yet, plus the working tree.
set -euo pipefail
image="ghcr.io/gitleaks/gitleaks:v8.30.1@sha256:c00b6bd0aeb3071cbcb79009cb16a60dd9e0a7c60e2be9ab65d25e6bc8abbb7f"
cd "$(dirname "$0")/.."
scan() { docker run --rm --user "$(id -u):$(id -g)" -v "$PWD:/repo:ro" -w /repo "$image" "$@" --redact --no-banner; }
scan git . --log-opts="${SCAN_RANGE:-origin/main..HEAD}"
for path in src portal example schemas public scripts tests docs .github dist; do
  if [ -e "$path" ]; then scan dir "$path"; fi
done
