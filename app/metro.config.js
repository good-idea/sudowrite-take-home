// Learn more: https://docs.expo.dev/guides/customizing-metro/
const path = require('path')

const { getDefaultConfig } = require('expo/metro-config')

const config = getDefaultConfig(__dirname)

// lib0's react-native build of `webcrypto` requires `isomorphic-webcrypto`
// solely for `getRandomValues`. We don't need cryptographic randomness for an
// MVP (it only seeds Yjs client IDs), so redirect that import to a tiny
// pure-JS shim instead of adding a native secure-random dependency.
const webcryptoShim = path.resolve(__dirname, 'shims/isomorphic-webcrypto.js')

const defaultResolveRequest = config.resolver.resolveRequest

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'isomorphic-webcrypto/src/react-native') {
    return { type: 'sourceFile', filePath: webcryptoShim }
  }
  const resolve = defaultResolveRequest ?? context.resolveRequest
  return resolve(context, moduleName, platform)
}

module.exports = config
