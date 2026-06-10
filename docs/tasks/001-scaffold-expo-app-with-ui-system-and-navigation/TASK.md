---
id: '001'
title: 'Scaffold Expo app with UI system and navigation'
slug: 'scaffold-expo-app-with-ui-system-and-navigation'
type: 'feature'
status: 'in-progress'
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

- [ ] Expo app in `app/` workspace, TypeScript, runs on an iPhone via `npx expo run:ios`
- [ ] `expo-router` with two routes: `index` (Home) and `doc/[id]` (Editor)
- [ ] UI primitives in `app/src/ui/`: `theme.ts` tokens (colors, spacing, type scale, radii) plus `Text`, `Button`, `Card`, `Screen`
- [ ] Home: list of document cards (title + 2-line truncated snippet); tapping navigates to the editor
- [ ] Editor: editable multiline `TextInput` seeded with the brief's sample text (local state for now; hardcoded docs are fine)
- [ ] `pnpm run lint` and `pnpm run type-check` pass

## Approach

- `npx create-expo-app` (or manual) inside `app/`, wired into the pnpm workspace
- Feature-folder layout: `app/src/ui/`, `app/src/features/documents/`, `app/src/features/editor/`; routes under `app/app/`
- Keep components dumb; tokens-first theming. No state library — React state only at this stage
- Hardcode 1–2 sample documents in a module so task 002 can swap the source to Yjs without UI changes

## Working state at completion

App launches on a phone, Home shows cards, tapping opens an editable editor with the sample text.

---

## Postmortem

**Models:** <!-- the models used in this session. Agents: use the /session-info command to get this. -->
**Notes:** <!-- What went well, what was tricky, approximations made, anything to improve next time -->
