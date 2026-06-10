import { router } from 'expo-router'
import { ScrollView } from 'react-native'
import { YStack } from 'tamagui'

import { Card } from '../../ui/Card'
import { Screen } from '../../ui/Screen'
import { Text } from '../../ui/Text'
import { theme } from '../../ui/theme'
import { documents } from './documents'

export function HomeScreen() {
  return (
    <Screen>
      <YStack gap="$2">
        <Text variant="hero">Speech to Edit</Text>
        <Text muted>
          Pick a draft, then use the editor as the foundation for voice-powered
          revisions.
        </Text>
      </YStack>

      <ScrollView
        contentContainerStyle={{
          gap: theme.space[4],
          paddingBottom: theme.space[6],
        }}
      >
        {documents.map((document) => (
          <Card
            accessibilityRole="button"
            key={document.id}
            onPress={() => router.push(`/doc/${document.id}`)}
          >
            <Text variant="title">{document.title}</Text>
            <Text muted numberOfLines={2}>
              {document.body}
            </Text>
          </Card>
        ))}
      </ScrollView>
    </Screen>
  )
}
