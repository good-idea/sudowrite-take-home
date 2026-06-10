// Pure-JS stand-in for `isomorphic-webcrypto` on React Native.
//
// lib0 (and therefore Yjs) only reach for `getRandomValues` here to seed each
// document's `clientID` — a value that must be reasonably unique across
// clients, NOT cryptographically secure. `Math.random` is sufficient for that,
// so this avoids pulling a native secure-random module into the app.
//
// If real entropy is ever required, swap this for `react-native-get-random-values`
// (a global crypto polyfill) and delete the Metro redirect in metro.config.js.

function getRandomValues(typedArray) {
  for (let i = 0; i < typedArray.length; i += 1) {
    typedArray[i] = (Math.random() * 0x100000000) >>> 0
  }
  return typedArray
}

module.exports = {
  ensureSecure() {},
  subtle: undefined,
  getRandomValues,
}
