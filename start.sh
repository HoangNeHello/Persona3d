#!/bin/bash
ROOT="$(cd "$(dirname "$0")" && pwd)"

echo "Starting backend..."
cd "$ROOT/backend" && npm run dev &
echo $! > "$ROOT/.backend.pid"

echo "Starting frontend..."
cd "$ROOT/frontend" && npm run dev &
echo $! > "$ROOT/.frontend.pid"

echo "Both servers running. Use ./stop.sh to stop them."
