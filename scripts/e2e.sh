#!/bin/bash
# The browser suite: one build, one server, and at most two Playwright runs
# against that server.
#
#   scripts/e2e.sh [spec names…] [playwright flags…]     (npm run test:e2e -- …)
#
# 1. The perf group (the `perf` project in playwright.config.ts) runs first,
#    alone, on one worker. Its tests count draw calls and frames on the paint's
#    WebGL canvas, and other browsers beside them starve those counts.
# 2. Every other spec then runs with as many workers as HEAVY_BROWSER says, and
#    one when it is unset. `heavy browser:<n>` sets it to the slots it granted,
#    so the suite never opens more browsers than the machine's cap. The config
#    reads it; this script only checks it.
#
# Two runs and not one run with project dependencies: a dependency that fails
# skips the projects after it, and a failing perf test must not stop the other
# specs from running.
#
# Spec names select specs as Playwright's own file filters do (regular
# expressions on the file path, `smoke` or `perf-budget.spec.ts:40`). A run
# whose names match no perf spec skips the perf run; one whose names match only
# perf specs skips the second run. A name that matches no spec fails the run.
#
# The port is E2E_PORT, 4173 when unset, so two sessions can run the suite at
# once. The script frees that port only, and only its listeners.
#
# Playwright reuses the server this script starts because the config sets
# reuseExistingServer off CI, so do not export CI here. Each run's log must
# show Playwright's "WebServer is already available" line; without it
# Playwright started (and rebuilt) a server of its own, and the run fails.
#
# Written for macOS's bash 3.2: no mapfile, and no bare "${arr[@]}" on a
# possibly empty array under set -u.
set -euo pipefail

PORT="${E2E_PORT:-4173}"
case "$PORT" in
  ''|*[!0-9]*) echo "e2e: E2E_PORT must be a port number, got '$PORT'" >&2; exit 2 ;;
esac
export E2E_PORT="$PORT"
URL="http://localhost:$PORT"

WORKERS="${HEAVY_BROWSER:-1}"
case "$WORKERS" in
  ''|*[!0-9]*|0) echo "e2e: HEAVY_BROWSER must be a whole number of 1 or more, got '$WORKERS'" >&2; exit 2 ;;
esac

cd "$(dirname "$0")/.."

SERVER_PID=""
SERVER_LOG=""
SUMMARY=()
FAILED=0

mtime() { stat -f %m "$1" 2>/dev/null || stat -c %Y "$1"; }
strip_ansi() { sed 's/\x1b\[[0-9;]*[A-Za-z]//g'; }
# Listeners only: a browser tab open on the port is a client, not the server.
port_pids() { lsof -ti:"$PORT" -sTCP:LISTEN 2>/dev/null || true; }

stop_server() {
  if [ -n "$SERVER_PID" ]; then
    # The server runs in its own process group (see start_server); kill that
    # group only, never a blanket pkill that could hit a running dev server.
    kill -TERM -- "-$SERVER_PID" 2>/dev/null || true
    local i=0
    while [ -n "$(port_pids)" ] && [ "$i" -lt 50 ]; do sleep 0.2; i=$((i + 1)); done
    kill -KILL -- "-$SERVER_PID" 2>/dev/null || true
    wait "$SERVER_PID" 2>/dev/null || true
    SERVER_PID=""
  fi
  local i=0
  while [ -n "$(port_pids)" ] && [ "$i" -lt 50 ]; do sleep 0.2; i=$((i + 1)); done
  if [ -n "$(port_pids)" ]; then
    echo "e2e: port $PORT still held after stopping the server" >&2
    return 1
  fi
}

trap 'stop_server || true; rm -f "$SERVER_LOG"' EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

start_server() {
  SERVER_LOG="$(mktemp -t e2e-server)"
  # perl's setpgrp puts the server in its own process group, so stop_server can
  # kill it as a group and a terminal Ctrl-C does not reach it before the trap.
  perl -e 'setpgrp(0, 0); exec @ARGV' npx wrangler dev --port "$PORT" >"$SERVER_LOG" 2>&1 &
  SERVER_PID=$!
  local waited=0
  until [ "$(curl -s --max-time 5 -o /dev/null -w '%{http_code}' "$URL" || true)" = "200" ]; do
    if [ "$waited" -ge 120 ]; then
      echo "e2e: server did not answer 200 on $URL within 120 s; log tail:" >&2
      tail -20 "$SERVER_LOG" >&2
      return 1
    fi
    sleep 1
    waited=$((waited + 1))
  done
}

# run_group <label> <playwright args…>: one Playwright run against the server, one summary line.
run_group() {
  local label="$1"
  shift
  local log rc counts
  log="$(mktemp -t e2e-run)"
  set +e
  DEBUG=pw:webserver npx playwright test "$@" 2>&1 | tee "$log"
  rc=$?
  set -e
  if ! grep -q 'WebServer is already available' "$log"; then
    echo "e2e: Playwright did not reuse the server on $PORT for: $label" >&2
    rc=1
  fi
  if [ "$(mtime dist/index.html)" != "$BUILD_MTIME" ]; then
    echo "e2e: dist/index.html changed during: $label" >&2
    rc=1
  fi
  counts="$(strip_ansi <"$log" | grep -E '^ *[0-9]+ (passed|failed|flaky|skipped|did not run)' | sed 's/^ *//' | tr '\n' ' ' || true)"
  SUMMARY+=("exit $rc · ${counts:-no counts} · $label")
  [ "$rc" -eq 0 ] || FAILED=1
  rm -f "$log"
}

# The positional arguments: those that do not start with `-` and do not follow
# a bare `--flag` as its value (`--grep foo`, `--project x`).
POSITIONALS=()
prev=""
for arg in ${@+"$@"}; do
  case "$arg" in
    -*) ;;
    *) case "$prev" in --*=*|"") POSITIONALS+=("$arg") ;; -*) ;; *) POSITIONALS+=("$arg") ;; esac ;;
  esac
  prev="$arg"
done

# Which groups the names select: every group when there are none.
RUN_PERF=1
RUN_REST=1
if [ "${#POSITIONALS[@]}" -gt 0 ]; then
  RUN_PERF=0
  RUN_REST=0
  for name in "${POSITIONALS[@]}"; do
    pattern="${name%%:[0-9]*}"
    for file in tests/e2e/*.spec.ts; do
      if [[ "$PWD/$file" =~ $pattern ]]; then
        case "$file" in
          */perf-budget.spec.ts) RUN_PERF=1 ;;
          *) RUN_REST=1 ;;
        esac
      fi
    done
  done
  if [ "$RUN_PERF" -eq 0 ] && [ "$RUN_REST" -eq 0 ]; then
    echo "e2e: no spec in tests/e2e matches: ${POSITIONALS[*]}" >&2
    exit 1
  fi
fi

for pid in $(port_pids); do kill -9 "$pid" 2>/dev/null || true; done

npm run build
BUILD_MTIME="$(mtime dist/index.html)"

if start_server; then
  # --pass-with-no-tests: a flag such as --grep may leave a group empty, which is not a failure.
  if [ "$RUN_PERF" -eq 1 ]; then
    run_group "perf group, one worker" --project=perf --pass-with-no-tests ${@+"$@"}
  fi
  if [ "$RUN_REST" -eq 1 ]; then
    run_group "the rest, $WORKERS worker(s) (HEAVY_BROWSER)" \
      --project=desktop-chromium --project=mobile-chromium --pass-with-no-tests ${@+"$@"}
  fi
else
  SUMMARY+=("exit 1 · the server did not start on $PORT")
  FAILED=1
fi
stop_server || FAILED=1

echo
echo "e2e summary, port $PORT, ${SECONDS} s:"
for line in "${SUMMARY[@]}"; do echo "  $line"; done
exit "$FAILED"
