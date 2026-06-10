import { SafeAreaView } from 'react-native-safe-area-context'
import { YStack, type YStackProps } from 'tamagui'

import { theme } from './theme'

type ScreenProps = YStackProps & {
  children: React.ReactNode
}

export function Screen({ children, ...props }: ScreenProps) {
  return (
    <SafeAreaView style={{ backgroundColor: theme.color.background, flex: 1 }}>
      <YStack flex={1} padding="$4" gap="$4" {...props}>
        {children}
      </YStack>
    </SafeAreaView>
  )
}
