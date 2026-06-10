import {
  Text as TamaguiText,
  type TextProps as TamaguiTextProps,
} from 'tamagui'

import { theme } from './theme'

type TextVariant = 'caption' | 'body' | 'title' | 'hero'

type TextProps = TamaguiTextProps & {
  variant?: TextVariant
  muted?: boolean
}

const variantStyles: Record<
  TextVariant,
  Pick<TamaguiTextProps, 'fontSize' | 'fontWeight' | 'lineHeight'>
> = {
  caption: { fontSize: theme.type.caption, lineHeight: 18 },
  body: { fontSize: theme.type.body, lineHeight: 24 },
  title: { fontSize: theme.type.title, fontWeight: '700', lineHeight: 28 },
  hero: { fontSize: theme.type.hero, fontWeight: '800', lineHeight: 38 },
}

export function Text({
  variant = 'body',
  muted = false,
  color,
  ...props
}: TextProps) {
  return (
    <TamaguiText
      color={color ?? (muted ? theme.color.textMuted : theme.color.text)}
      {...variantStyles[variant]}
      {...props}
    />
  )
}
