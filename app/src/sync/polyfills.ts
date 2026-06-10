/**
 * Polyfills that Yjs / y-websocket need on React Native's Hermes runtime, which
 * lacks TextEncoder/TextDecoder and Buffer. Import this module first, before any
 * Yjs code runs (it is imported at the top of documentStore.ts and _layout.tsx).
 */
import { Buffer } from 'buffer'
import { TextDecoder, TextEncoder } from 'text-encoding'

type RuntimeGlobals = {
  TextEncoder?: unknown
  TextDecoder?: unknown
  Buffer?: unknown
}

const globals = globalThis as RuntimeGlobals

if (typeof globals.TextEncoder === 'undefined') {
  globals.TextEncoder = TextEncoder
}

if (typeof globals.TextDecoder === 'undefined') {
  globals.TextDecoder = TextDecoder
}

if (typeof globals.Buffer === 'undefined') {
  globals.Buffer = Buffer
}
