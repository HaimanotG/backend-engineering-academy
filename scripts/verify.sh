#!/bin/bash
# Full verification: content integrity, unit tests, types, production build,
# then route, interaction, responsive and accessibility smoke tests against a
# real preview server.
set -euo pipefail

cd "$(dirname "$0")/.."

PORT="${VERIFY_PORT:-4399}"
BASE="http://localhost:$PORT"

pnpm validate
pnpm test
pnpm typecheck
pnpm build

echo ""
echo "Starting preview on $BASE"
./node_modules/.bin/vite preview --port "$PORT" --strictPort > /private/var/folders/yt/1ryqll_d3y7802qc2_vfw6km0000gn/T/bea-preview.log 2>&1 &
PREVIEW_PID=$!
trap 'kill "$PREVIEW_PID" 2>/dev/null || true' EXIT

for _ in $(seq 1 60); do
  if curl -sf "$BASE" > /dev/null 2>&1; then break; fi
  sleep 0.25
done

if ! curl -sf "$BASE" > /dev/null 2>&1; then
  echo "Preview server did not start; log follows:"
  cat /private/var/folders/yt/1ryqll_d3y7802qc2_vfw6km0000gn/T/bea-preview.log
  exit 1
fi

SMOKE_BASE_URL="$BASE" ./scripts/smoke-routes.sh
SMOKE_BASE_URL="$BASE" node scripts/smoke-interactions.mjs
SMOKE_BASE_URL="$BASE" node scripts/smoke-a11y.mjs

echo ""
echo "Full verification passed."
