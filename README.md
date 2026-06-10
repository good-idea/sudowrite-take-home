# Sudowrite Speech-to-Edit Take-home

React Native / Expo iOS proof-of-concept for editing prose with dictated instructions.

## Current status

Completed / merged:

- Expo iOS app shell with a simple UI system.
- Home screen with document cards (title + snippet) and navigation to an editor.
- Native multiline text editor for prose.
- Yjs sync architecture with a `y-websocket` server in `api/`.
- Document state persists to LevelDB and is designed to support multiple clients without last-write-wins data loss.

In progress / known issue:

- Voice capture with on-device speech recognition is partially implemented in task 003, but currently has a bug and is not considered demo-ready yet.

Not completed yet:

- OpenRouter-powered interpretation of edit instructions.
- Applying AI edits via diff → Yjs operations.
- Diff preview with Apply/Reject.
- Undo for AI edits.
- Demo video.

## Running the app on an iPhone

The app syncs documents through a [Yjs](https://yjs.dev) `y-websocket` server in `api/`, which persists to LevelDB so documents survive restarts.

Prerequisites:

- macOS with Xcode installed.
- A physical iPhone connected by cable.
- The iPhone and Mac on the same Wi-Fi network.
- pnpm installed.

Install dependencies:

```bash
pnpm install
```

Start the sync server in terminal 1:

```bash
pnpm sync:server
```

This starts the Yjs websocket server at `ws://0.0.0.0:1234` and persists data to `api/.ydata`.

Start the iOS dev build in terminal 2:

```bash
pnpm run app:ios
```

For the iOS simulator:

```bash
pnpm run app:ios -- --sim
```

The first build compiles a native dev client and can take a few minutes. The run script auto-detects your Mac's LAN IP for the sync URL. You can override it if needed:

```bash
SYNC_HOST=192.168.1.42 pnpm run app:ios
SYNC_PORT=1234 pnpm run app:ios
EXPO_PUBLIC_SYNC_URL=ws://10.0.0.5:1234 pnpm run app:ios
```

If the app is stuck on "Connecting to sync server…", confirm the server is running and your Mac firewall allows incoming connections on port `1234`.

## Product decisions

- **Plain text editor:** The core task is prose editing, not formatting, so a native multiline `TextInput` is sufficient for this proof of concept. A rich-text editor would add native and Yjs binding complexity that is hard to justify in a two-hour timebox.
- **Home screen with document cards:** Even for a prototype, writers usually think in terms of drafts/documents. The card list makes the app feel like a writing tool rather than a single text box.
- **Conflict-free sync first:** Yjs was prioritized early because it is an explicit requirement and shapes the editor architecture.
- **On-device speech recognition:** The planned voice path uses native iOS speech recognition for fast transcription, with the transcript then sent to the LLM as an edit instruction. This is currently incomplete due to the task 003 bug.

## Architecture

- `app/` contains the Expo / React Native app.
- `api/` contains the Yjs websocket sync server.
- `shared/` is reserved for shared edit-pipeline code and tests.

The sync model is:

- Each document uses its own Yjs room, e.g. `doc:<id>`.
- Document body text lives in a `Y.Text`.
- The Home screen is backed by synced document metadata for title/snippet display.
- Local edits are applied to Yjs instead of replacing server state wholesale, so a second client can connect to the same room and merge concurrent changes through Yjs CRDT updates.

Planned AI edit pipeline:

```text
speech transcript → LLM edit result → revised text → local diff → minimal Yjs insert/delete ops
```

The intended design is to start with full revised text from the LLM for reliability, while keeping an extension point for structured edit operations later.

## AI usage

AI was used to help read the brief, scope the work into small milestones, compare architecture options, and draft task files / documentation. Product and architecture decisions were manually reviewed, especially around using native text editing, Yjs sync, on-device speech recognition, and deferring richer editor features.

## What I would do next

1. Fix task 003 so speech recognition reliably captures a final instruction transcript.
2. Add the OpenRouter edit call and parse a validated revised-text response.
3. Apply AI edits through diff → Yjs operations instead of replacing the whole document.
4. Add a diff preview with Apply/Reject.
5. Add Undo for AI edits via a scoped Yjs `UndoManager`.
6. Record a short iPhone demo video showing Home → Editor → synced persistence → voice transcript.

## Commands

- `pnpm install`
- `pnpm sync:server` — start the Yjs sync server
- `pnpm run app:ios` — build + run the iOS dev client (add `-- --sim` for the simulator)
- `pnpm test`
- `pnpm run lint`
- `pnpm run type-check`
- `pnpm run task:list`
