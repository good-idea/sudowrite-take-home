import { Stack, useLocalSearchParams } from 'expo-router'
import { useMemo, useState } from 'react'
import { ScrollView, TextInput } from 'react-native'
import { YStack } from 'tamagui'

import { Button } from '../../ui/Button'
import { Screen } from '../../ui/Screen'
import { Text } from '../../ui/Text'
import { theme } from '../../ui/theme'
import { getDocument } from '../documents/documents'

export function EditorScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const document = useMemo(() => getDocument(id), [id])
  const [draft, setDraft] = useState(document?.body ?? '')

  if (!document) {
    return (
      <Screen justifyContent="center">
        <Stack.Screen options={{ title: 'Missing draft' }} />
        <Text variant="title">Draft not found</Text>
        <Text muted>Go back and choose another document.</Text>
      </Screen>
    )
  }

  return (
    <Screen paddingBottom={0}>
      <Stack.Screen options={{ title: document.title }} />
      <YStack gap="$2">
        <Text variant="title">{document.title}</Text>
        <Text muted>
          Plain text for now. Your edits are local until sync lands next.
        </Text>
      </YStack>

      <ScrollView
        contentContainerStyle={{ paddingBottom: theme.space[6] }}
        keyboardShouldPersistTaps="handled"
      >
        <TextInput
          multiline
          onChangeText={setDraft}
          scrollEnabled={false}
          style={{
            backgroundColor: theme.color.surface,
            borderColor: theme.color.border,
            borderRadius: theme.radii.lg,
            borderWidth: 1,
            color: theme.color.text,
            fontSize: theme.type.body,
            lineHeight: 24,
            minHeight: 420,
            padding: theme.space[4],
            textAlignVertical: 'top',
          }}
          value={draft}
        />
      </ScrollView>

      <YStack
        backgroundColor={theme.color.background}
        paddingBottom="$4"
        paddingTop="$2"
      >
        <Button label="Voice edit coming next" onPress={() => undefined} />
      </YStack>
    </Screen>
  )
}
