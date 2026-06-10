import { Stack, useLocalSearchParams } from 'expo-router'
import { ScrollView, TextInput } from 'react-native'
import { YStack } from 'tamagui'

import { useDocument } from '../../sync/useDocument'
import { Button } from '../../ui/Button'
import { Screen } from '../../ui/Screen'
import { Text } from '../../ui/Text'
import { theme } from '../../ui/theme'

export function EditorScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { title, body, synced, setTitle, setBody } = useDocument(id)

  return (
    <Screen paddingBottom={0}>
      <Stack.Screen options={{ title: title || 'Untitled' }} />

      <YStack gap="$2">
        <TextInput
          onChangeText={setTitle}
          placeholder="Untitled"
          placeholderTextColor={theme.color.textMuted}
          style={{
            color: theme.color.text,
            fontSize: theme.type.title,
            fontWeight: '700',
          }}
          value={title}
        />
        <Text muted variant="caption">
          {synced
            ? 'Synced. Edits save automatically and merge across devices.'
            : 'Connecting to sync server…'}
        </Text>
      </YStack>

      <ScrollView
        contentContainerStyle={{ paddingBottom: theme.space[6] }}
        keyboardShouldPersistTaps="handled"
      >
        <TextInput
          multiline
          onChangeText={setBody}
          placeholder="Start writing…"
          placeholderTextColor={theme.color.textMuted}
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
          value={body}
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
