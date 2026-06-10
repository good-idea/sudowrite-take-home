---
id: '003'
title: 'Voice capture with on-device speech recognition'
slug: 'voice-capture-with-on-device-speech-recognition'
type: 'feature'
status: 'in-progress'
milestone: null
created: '2026-06-10'
updated: '2026-06-10'
---

# Voice capture with on-device speech recognition

## Summary

Add a record button to the editor that captures the user's spoken edit instruction via on-device speech recognition (`expo-speech-recognition` / iOS SFSpeechRecognizer) and shows a live transcript.

## Context

The brief requires a button that starts audio recording for voice edit instructions. We chose on-device STT over uploading audio: faster, free, live partial results, and it keeps the LLM call (task 004) a simple text-in/text-out request. Requires a dev build (already our delivery model per task 001).

## Requirements

- [x] `expo-speech-recognition` installed with mic + speech-recognition permission strings in app config; prebuild succeeds
- [x] Record button in the editor: tap to start, tap to stop (or auto-stop on end of speech)
- [x] Live partial transcript displayed while speaking; final transcript surfaced to the editor screen
- [x] Clear states: idle / listening / error (permission denied, recognizer unavailable)
- [x] Hook-based API (`useSpeechInstruction()` in `app/src/ai/` or similar) returning status + transcript, so task 004 consumes a string and nothing else

## Approach

- Wrap the library in one hook; keep UI in the editor feature folder
- Final transcript ends in a "captured instruction" state with the text visible — task 004 attaches the LLM call to it (for now, a stub/no-op confirm)
- Test on the physical device early; permissions and recognizer availability are the main risk

## Working state at completion

Speak into the phone, see your words appear; instruction string available in state.

## Known issues

- After rebasing on task 002 sync work, the editor can clear out document contents. Task 003 remains `in-progress` until this is investigated and fixed.

---

## Postmortem

**Models:** <!-- the models used in this session. Agents: use the /session-info command to get this. -->
**Notes:** <!-- What went well, what was tricky, approximations made, anything to improve next time -->
