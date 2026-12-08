#!/usr/bin/env bash
# Usage: smoke_test.sh <site_url> <expected_build_id>
# Verifies the deployed site is reachable and serves the expected build.
set -euo pipefail
URL="${1%/}"; BUILD="$2"
for i in 1 2 3 4 5 6; do
  code=$(curl -s -o /dev/null -w "%{http_code}" "$URL/index.html" || true)
  if [ "$code" = "200" ] && curl -s "$URL/version.js" | grep -q "$BUILD"; then
    echo "Smoke test passed: $URL serves build $BUILD"; exit 0
  fi
  echo "Attempt $i: HTTP $code, build not yet visible; retrying..."; sleep 10
done
echo "Smoke test FAILED"; exit 1
