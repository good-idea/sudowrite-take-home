# sudowrite-take-home

Bare boilerplate monorepo for a React Native / Expo app plus API.

## Workspaces

- `app` — Expo / React Native app
- `api` — API package
- `shared` — shared code/types

## Running the app

The app syncs documents through a [Yjs](https://yjs.dev) `y-websocket` server
(in `api/`), which persists to LevelDB so documents survive restarts.

**1. Start the sync server** (terminal 1):

```bash
pnpm sync:server          # ws://0.0.0.0:1234, persists to api/.ydata
```

**2. Start the iOS dev build** (terminal 2):

```bash
# Physical iPhone — auto-detects your Mac's LAN IP for the sync URL.
# The phone must be on the same Wi-Fi as your Mac.
pnpm run app:ios

# iOS simulator — uses localhost.
pnpm run app:ios -- --sim
```

The first build compiles a native dev client and takes a few minutes. The
script sets `EXPO_PUBLIC_SYNC_URL` for you; override it if needed:

```bash
SYNC_HOST=192.168.1.42 pnpm run app:ios          # force a host
SYNC_PORT=1234 pnpm run app:ios                  # non-default port
EXPO_PUBLIC_SYNC_URL=ws://10.0.0.5:1234 pnpm run app:ios   # full override
```

If the app is stuck on "Connecting to sync server…", confirm the server is
running and that your Mac's firewall allows incoming connections on the port.

## Commands

- `pnpm install`
- `pnpm sync:server` — start the Yjs sync server
- `pnpm run app:ios` — build + run the iOS dev client (add `-- --sim` for the simulator)
- `pnpm test`
- `pnpm run lint`
- `pnpm run type-check`
- `pnpm run task:list`
