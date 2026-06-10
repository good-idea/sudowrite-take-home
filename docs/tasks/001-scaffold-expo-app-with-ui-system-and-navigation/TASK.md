---
id: '001'
title: 'Scaffold Expo app with UI system and navigation'
slug: 'scaffold-expo-app-with-ui-system-and-navigation'
type: 'feature'
status: 'completed'
milestone: null
created: '2026-06-10'
updated: '2026-06-10'
---

# Scaffold Expo app with UI system and navigation

## Summary

Create the Expo (prebuild/dev-build) app in `app/` with a minimal UI design system, expo-router navigation, a Home screen listing document cards, and an Editor screen with a plain multiline `TextInput` seeded with the sample prose from the brief.

## Context

First milestone of the speech-to-edit take-home (see `docs/BRIEF.md`). Establishes the app shell every later task builds on. Delivery target is `npx expo run:ios` on a physical iPhone (dev build, not Expo Go) so later tasks can use native modules like `expo-speech-recognition`.

## Requirements

- [x] Expo app in `app/` workspace, TypeScript, runs on an iPhone via `npx expo run:ios`
- [x] `expo-router` with two routes: `index` (Home) and `doc/[id]` (Editor)
- [x] UI primitives in `app/src/ui/`: `theme.ts` tokens (colors, spacing, type scale, radii) plus `Text`, `Button`, `Card`, `Screen`
- [x] Home: list of document cards (title + 2-line truncated snippet); tapping navigates to the editor
- [x] Editor: editable multiline `TextInput` seeded with the brief's sample text (local state for now; hardcoded docs are fine)
- [x] `pnpm run lint` and `pnpm run type-check` pass

## Approach

- `npx create-expo-app` (or manual) inside `app/`, wired into the pnpm workspace
- Feature-folder layout: `app/src/ui/`, `app/src/features/documents/`, `app/src/features/editor/`; routes under `app/app/`
- Keep components dumb; tokens-first theming. No state library — React state only at this stage
- Hardcode 1–2 sample documents in a module so task 002 can swap the source to Yjs without UI changes

## Working state at completion

App launches on a phone, Home shows cards, tapping opens an editable editor with the sample text.

---

## Postmortem

**Models:** openai-codex/gpt-5.5 — 75 turns, 3,742,466 tokens, $3.314480
**Notes:** Scaffolded the Expo app with Tamagui, expo-router, feature folders, reusable UI primitives, and seeded editor content. The app was verified on Joseph’s iPhone. Expo SDK 56 initially hit a Swift 6.2 toolchain requirement on the installed Xcode 16.4 / Swift 6.1 setup, so the app was aligned to Expo SDK 54 to keep physical-device delivery working locally.
