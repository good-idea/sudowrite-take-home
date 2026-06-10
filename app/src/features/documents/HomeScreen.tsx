import { router } from 'expo-router'
import { ScrollView } from 'react-native'
import { XStack, YStack } from 'tamagui'

import { useDocumentIndex } from '../../sync/useDocumentIndex'
import { Button } from '../../ui/Button'
import { Card } from '../../ui/Card'
import { Screen } from '../../ui/Screen'
import { Text } from '../../ui/Text'
import { theme } from '../../ui/theme'

export function HomeScreen() {
  const { documents, synced, createDocument } = useDocumentIndex()

  const handleNewDocument = () => {
    const id = createDocument()
    router.push(`/doc/${id}`)
  }

  return (
    <Screen>
      <YStack gap="$2">
        <Text variant="hero">Speech to Edit</Text>
        <Text muted>
          Pick a draft, then use the editor as the foundation for voice-powered
          revisions.
        </Text>
      </YStack>

      <XStack alignItems="center" justifyContent="space-between">
        <Text variant="title">Documents</Text>
        <Button label="New document" onPress={handleNewDocument} />
      </XStack>

      <ScrollView
        contentContainerStyle={{
          gap: theme.space[4],
          paddingBottom: theme.space[6],
        }}
      >
        {documents.length === 0 ? (
          <Card disabled>
            <Text variant="title">
              {synced ? 'No documents yet' : 'Connecting to sync server…'}
            </Text>
            <Text muted>
              {synced
                ? 'Tap “New document” to start writing.'
                : 'Your documents will appear here once the server connects.'}
            </Text>
          </Card>
        ) : (
          documents.map((document) => (
            <Card
              accessibilityRole="button"
              key={document.id}
              onPress={() => router.push(`/doc/${document.id}`)}
            >
              <Text variant="title">{document.title}</Text>
              <Text muted numberOfLines={2}>
                {document.snippet || 'Empty document'}
              </Text>
            </Card>
          ))
        )}
      </ScrollView>
    </Screen>
  )
}
