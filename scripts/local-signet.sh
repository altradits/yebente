#!/bin/sh
# Local Signet wallet stack: two waved daemons plus the bridge.
#
#   sh scripts/local-signet.sh          start everything (idempotent)
#   sh scripts/local-signet.sh status   show what is listening
#   sh scripts/local-signet.sh stop     stop what this script started
#
# Safe to re-run: daemons already listening are reused, and wallet
# password files are created only when missing. Never delete a
# password file for a wallet that exists: the daemon cannot unlock
# without the password it was created with.
#
# Env overrides:
#   WAVELENGTH_BIN_DIR   directory holding waved and wavecli
#                      (default: latest /tmp/wavelength-bin/*/,
#                       else waved/wavecli from PATH)
#   YEBENTE_SIGNET_DIR   wallet data root (default ~/.yebente-signet)
set -eu

ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
DATA="${YEBENTE_SIGNET_DIR:-$HOME/.yebente-signet}"
RUN="$DATA/run"
LOG="$DATA/logs"
W1_RPC=127.0.0.1:10049
W2_RPC=127.0.0.1:10059
BRIDGE_PORT=8765

find_bin() {
  if [ -n "${WAVELENGTH_BIN_DIR:-}" ] && [ -x "$WAVELENGTH_BIN_DIR/waved" ]; then
    printf '%s\n' "$WAVELENGTH_BIN_DIR"
    return 0
  fi
  latest=$(ls -d /tmp/wavelength-bin/*/ 2>/dev/null | sort -V | tail -1 || true)
  if [ -n "$latest" ] && [ -x "$latest/waved" ]; then
    printf '%s\n' "$latest"
    return 0
  fi
  if command -v waved >/dev/null 2>&1; then
    dirname "$(command -v waved)"
    return 0
  fi
  return 1
}

listening_pid() {
  lsof -ti "tcp:$1" -sTCP:LISTEN 2>/dev/null | head -1 || true
}

wait_listen() {
  i=0
  while [ $i -lt 40 ]; do
    if [ -n "$(listening_pid "$1")" ]; then return 0; fi
    i=$((i + 1))
    sleep 0.5
  done
  return 1
}

ensure_password() {
  if [ ! -f "$1" ]; then
    (umask 077; openssl rand -hex 32 >"$1")
    chmod 600 "$1"
    echo "created $1 (wallet password file; keep it, never commit it)"
  fi
}

unlock_wallet() {
  # $1 datadir, $2 rpc, $3 password file
  pw=$(cat "$3")
  WAVED_WALLET_PASSWORD="$pw" "$WAVECLI" --network=signet --datadir="$1" \
    --rpcserver="$2" unlock >/dev/null 2>&1 && return 0
  WAVED_WALLET_PASSWORD="$pw" "$WAVECLI" --network=signet --datadir="$1" \
    --rpcserver="$2" create >/dev/null 2>&1 || true
  WAVED_WALLET_PASSWORD="$pw" "$WAVECLI" --network=signet --datadir="$1" \
    --rpcserver="$2" unlock >/dev/null 2>&1 || echo "note: unlock failed for $1; the page unlocks on sign-in too"
}

start_daemon() {
  # $1 name, $2 datadir, $3 rpc, $4 data root, $5 gateway, $6 password file
  if [ -n "$(listening_pid "${3##*:}")" ]; then
    echo "$1 already running on $3"
    return 0
  fi
  mkdir -p "$4" "$RUN" "$LOG"
  nohup "$WAVED" --network=signet --wallet.type=lwwallet --datadir="$2" \
    --rpc.listenaddr="$3" --rpc.gateway.listenaddr="$5" \
    >>"$LOG/$1.log" 2>&1 &
  echo $! >"$RUN/$1.pid"
  if wait_listen "${3##*:}"; then
    echo "$1 started on $3 (log: $LOG/$1.log)"
    unlock_wallet "$2" "$3" "$6"
  else
    echo "$1 did not come up; see $LOG/$1.log" >&2
    return 1
  fi
}

start_bridge() {
  if [ -n "$(listening_pid "$BRIDGE_PORT")" ]; then
    echo "bridge already running on $BRIDGE_PORT"
    return 0
  fi
  command -v node >/dev/null 2>&1 || { echo "node not found on PATH" >&2; return 1; }
  mkdir -p "$RUN" "$LOG"
  (
    cd "$ROOT"
    export YEBENTE_BRIDGE=1
    export WAVE_CLI="$WAVECLI"
    export PORT="$BRIDGE_PORT" HOST=127.0.0.1
    export BRIDGE_W1_DATADIR="$DATA/w1" BRIDGE_W1_RPC="$W1_RPC"
    export BRIDGE_W2_DATADIR="$DATA/w2" BRIDGE_W2_RPC="$W2_RPC"
    export BRIDGE_W1_PASSWORD_FILE="$DATA/wallet1.pass"
    export BRIDGE_W2_PASSWORD_FILE="$DATA/wallet2.pass"
    nohup node server.mjs >>"$LOG/bridge.log" 2>&1 &
    echo $! >"$RUN/bridge.pid"
  )
  if wait_listen "$BRIDGE_PORT"; then
    echo "bridge started on http://localhost:$BRIDGE_PORT/ (log: $LOG/bridge.log)"
  else
    echo "bridge did not come up; see $LOG/bridge.log" >&2
    return 1
  fi
}

do_start() {
  BINDIR=$(find_bin) || {
    echo "waved not found. Download a release from" >&2
    echo "https://github.com/lightninglabs/wavelength/releases and set WAVELENGTH_BIN_DIR." >&2
    return 1
  }
  WAVED="$BINDIR/waved"
  WAVECLI="$BINDIR/wavecli"
  mkdir -p "$DATA/w1" "$DATA/w2" "$RUN" "$LOG"
  chmod 700 "$DATA"
  ensure_password "$DATA/wallet1.pass"
  ensure_password "$DATA/wallet2.pass"
  start_daemon wallet1 "$DATA/w1" "$W1_RPC" "$DATA" 127.0.0.1:10051 "$DATA/wallet1.pass"
  start_daemon wallet2 "$DATA/w2" "$W2_RPC" "$DATA" 127.0.0.1:10061 "$DATA/wallet2.pass"
  start_bridge
  echo "Open http://localhost:$BRIDGE_PORT/ in a browser."
}

do_stop() {
  for name in bridge wallet2 wallet1; do
    pidfile="$RUN/$name.pid"
    if [ -f "$pidfile" ]; then
      pid=$(cat "$pidfile")
      if kill -0 "$pid" 2>/dev/null; then
        kill "$pid" && echo "stopped $name (pid $pid)"
      fi
      rm -f "$pidfile"
    fi
  done
  echo "Note: daemons started by other means (other terminals, sessions) were left running."
}

do_status() {
  for pair in "bridge:$BRIDGE_PORT" "wallet1:$W1_RPC" "wallet2:$W2_RPC"; do
    name=${pair%%:*}
    rest=${pair#*:}
    port=${rest##*:}
    pid=$(listening_pid "$port")
    if [ -n "$pid" ]; then
      echo "$name listening on $port (pid $pid)"
    else
      echo "$name NOT listening on $port"
    fi
  done
  if curl -fsS -o /dev/null --max-time 3 "http://127.0.0.1:$BRIDGE_PORT/healthz" 2>/dev/null; then
    echo "bridge healthz ok"
  else
    echo "bridge healthz not answering"
  fi
}

case "${1:-start}" in
  start) do_start ;;
  stop) do_stop ;;
  status) do_status ;;
  *) echo "usage: sh scripts/local-signet.sh [start|status|stop]" >&2; exit 2 ;;
esac
