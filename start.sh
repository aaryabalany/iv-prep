#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"

if ! docker info >/dev/null 2>&1; then
  echo "Open Docker Desktop first, then run this launcher again." >&2
  exit 1
fi
docker compose up -d --pull never piston
for attempt in {1..30}; do
  if curl -fsS --max-time 2 http://127.0.0.1:2000/api/v2/runtimes 2>/dev/null | grep -q '"java"'; then break; fi
  if [[ $attempt == 30 ]]; then echo "Piston has no Java runtime. Check piston/packages/java." >&2; exit 1; fi
  sleep 1
done

if [[ ! -f frontend/node_modules/monaco-editor/min/vs/loader.js ]]; then
  (cd frontend && npm ci)
fi
(cd backend && exec ./mvnw -q spring-boot:run) &
backend=$!
frontend=''
cleanup() {
  if [[ -n "$frontend" ]]; then kill "$frontend" 2>/dev/null || true; fi
  kill "$backend" 2>/dev/null || true
}
trap cleanup EXIT
trap 'exit 0' INT TERM
for attempt in {1..60}; do
  kill -0 "$backend" 2>/dev/null || { echo "Backend stopped. Check the logs above." >&2; exit 1; }
  if curl -fsS --max-time 2 http://127.0.0.1:8081/api/health 2>/dev/null | grep -q '^ok$'; then break; fi
  if [[ $attempt == 60 ]]; then echo "Backend did not start." >&2; exit 1; fi
  sleep 1
done
(cd frontend && node sync-editor.mjs && exec node node_modules/next/dist/bin/next dev -H 127.0.0.1 -p 3000) &
frontend=$!
echo "IV Prep at http://127.0.0.1:3000 and API at http://127.0.0.1:8081. Ctrl+C stops both."
while kill -0 "$frontend" 2>/dev/null && kill -0 "$backend" 2>/dev/null; do sleep 2; done
