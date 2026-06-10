import { Pressable } from 'react-native'

import { Text } from './Text'
import { theme } from './theme'

type ButtonProps = {
  label: string
  onPress: () => void
}

export function Button({ label, onPress }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        alignItems: 'center',
        backgroundColor: pressed
          ? theme.color.primaryPressed
          : theme.color.primary,
        borderRadius: theme.radii.md,
        paddingHorizontal: theme.space[4],
        paddingVertical: theme.space[3],
      })}
    >
      <Text color="white" fontWeight="700">
        {label}
      </Text>
    </Pressable>
  )
}
