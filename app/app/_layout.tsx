// Install TextEncoder/TextDecoder before any Yjs code runs.
import '../src/sync/polyfills'

import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { TamaguiProvider } from 'tamagui'

import tamaguiConfig from '../tamagui.config'
import { theme } from '../src/ui/theme'

export default function RootLayout() {
  return (
    <TamaguiProvider config={tamaguiConfig} defaultTheme="light">
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          contentStyle: { backgroundColor: theme.color.background },
          headerShadowVisible: false,
          headerStyle: { backgroundColor: theme.color.background },
          headerTintColor: theme.color.text,
        }}
      />
    </TamaguiProvider>
  )
}
