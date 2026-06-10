import {
  Pressable,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native'

import { theme } from './theme'

type CardProps = PressableProps & {
  children: React.ReactNode
  style?: StyleProp<ViewStyle>
}

export function Card({ children, style, ...props }: CardProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        {
          backgroundColor: theme.color.surface,
          borderColor: theme.color.border,
          borderRadius: theme.radii.lg,
          borderWidth: 1,
          gap: theme.space[2],
          opacity: pressed ? 0.72 : 1,
          padding: theme.space[4],
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.08,
          shadowRadius: 18,
        },
        style,
      ]}
      {...props}
    >
      {children}
    </Pressable>
  )
}
