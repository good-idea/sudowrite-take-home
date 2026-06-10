// Ambient types for sync dependencies that ship without their own.

// `text-encoding` (pure-JS TextEncoder/TextDecoder polyfill).
declare module 'text-encoding' {
  export class TextEncoder {
    encoding: string
    encode(input?: string): Uint8Array
  }
  export class TextDecoder {
    constructor(label?: string, options?: { fatal?: boolean })
    decode(
      input?: ArrayBufferView | ArrayBuffer,
      options?: { stream?: boolean }
    ): string
  }
}

// Expo inlines `EXPO_PUBLIC_*` env vars at build time via `process.env`.
declare const process: {
  env: Record<string, string | undefined>
}
