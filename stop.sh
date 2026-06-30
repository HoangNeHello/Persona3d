#!/bin/bash
ROOT="$(cd "$(dirname "$0")" && pwd)"

stop() {
  local name=$1
  local pidfile="$ROOT/.$name.pid"
  if [ -f "$pidfile" ]; then
    kill $(cat "$pidfile") 2>/dev/null && echo "Stopped $name." || echo "$name was not running."
    rm "$pidfile"
  else
    echo "No PID file for $name."
  fi
}

stop backend
stop frontend
