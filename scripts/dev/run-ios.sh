#!/usr/bin/env bash
set -euo pipefail

# Launch the iOS dev build with EXPO_PUBLIC_SYNC_URL pointed at the y-websocket
# server. Auto-detects the Mac's LAN IP so a physical iPhone can reach it.
#
# Usage:
#   pnpm run app:ios            # build + run on a connected iPhone (LAN IP)
#   pnpm run app:ios -- --sim   # build + run on the iOS simulator (localhost)
#
# Overrides:
#   SYNC_HOST=192.168.1.42   force the host the app connects to
#   SYNC_PORT=1234           server port (default 1234)
#   EXPO_PUBLIC_SYNC_URL=... bypass detection entirely

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"

SYNC_PORT="${SYNC_PORT:-1234}"
TARGET="device"

for arg in "$@"; do
  case "$arg" in
    --sim | --simulator) TARGET="sim" ;;
    *) ;;
  esac
done

detect_lan_ip() {
  # Try common interfaces (Wi-Fi is usually en0, wired en1).
  for iface in en0 en1 en2; do
    ip="$(ipconfig getifaddr "$iface" 2>/dev/null || true)"
    if [[ -n "${ip}" ]]; then
      echo "${ip}"
      return 0
    fi
  done
  return 1
}

if [[ -z "${EXPO_PUBLIC_SYNC_URL:-}" ]]; then
  if [[ -n "${SYNC_HOST:-}" ]]; then
    HOST="${SYNC_HOST}"
  elif [[ "${TARGET}" == "sim" ]]; then
    HOST="localhost"
  else
    if ! HOST="$(detect_lan_ip)"; then
      echo "Could not auto-detect a LAN IP. Set SYNC_HOST or EXPO_PUBLIC_SYNC_URL." >&2
      exit 1
    fi
  fi
  export EXPO_PUBLIC_SYNC_URL="ws://${HOST}:${SYNC_PORT}"
fi

echo "Sync server: ${EXPO_PUBLIC_SYNC_URL}"
echo "Make sure it is running: pnpm sync:server"
echo

cd "${REPO_ROOT}/app"
if [[ "${TARGET}" == "sim" ]]; then
  exec pnpm run ios:sim
else
  exec pnpm run ios
fi
