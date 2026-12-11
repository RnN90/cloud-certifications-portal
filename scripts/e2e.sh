#!/usr/bin/env bash
# Runs Playwright in a pinned image, so fonts and pixels match everywhere.
# Docker is a test tool here; the application itself does not use containers.
# The memory limit makes a runaway browser fail the test instead of freezing the host.
set -euo pipefail
image="mcr.microsoft.com/playwright:v1.64.1-noble@sha256:2f05f8a734509a7b3f26a912639488ee08f58a7b292d14d62271bcff9038768f"
cd "$(dirname "$0")/.."
exec docker run --rm --init --memory 3g --network host --user "$(id -u):$(id -g)" \
  -e HOME=/tmp -e CI -e PARITY_BASE_URL -e PARITY_PATH \
  -v "$PWD:/work" -w /work "$image" node_modules/.bin/playwright test "$@"
