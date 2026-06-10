import { Stack, useLocalSearchParams } from 'expo-router'
import { ScrollView, TextInput } from 'react-native'
import { YStack } from 'tamagui'

import { useSpeechInstruction } from '../../ai/useSpeechInstruction'
import { useDocument } from '../../sync/useDocument'
import { Button } from '../../ui/Button'
import { Screen } from '../../ui/Screen'
import { Text } from '../../ui/Text'
import { theme } from '../../ui/theme'

export function EditorScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { title, body, synced, setTitle, setBody } = useDocument(id)
  const speechInstruction = useSpeechInstruction()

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
        <Text muted>
          Capture a voice instruction, then attach it to an edit in the next
          task.
        </Text>
      </YStack>

      <YStack
        backgroundColor={theme.color.surface}
        borderColor={theme.color.border}
        borderRadius={theme.radii.lg}
        borderWidth={1}
        gap="$2"
        padding="$4"
      >
        <Text fontWeight="700">Voice instruction</Text>
        {speechInstruction.status === 'listening' ? (
          <Text>
            {speechInstruction.transcript || 'Listening for your instruction…'}
          </Text>
        ) : null}
        {speechInstruction.status === 'error' ? (
          <Text color={theme.color.danger}>
            {speechInstruction.error?.message}
          </Text>
        ) : null}
        {speechInstruction.status === 'idle' &&
        speechInstruction.capturedInstruction.length === 0 ? (
          <Text muted>Tap Record and say what you want changed.</Text>
        ) : null}
        {speechInstruction.capturedInstruction.length > 0 ? (
          <YStack gap="$1">
            <Text muted variant="caption">
              Captured instruction
            </Text>
            <Text>{speechInstruction.capturedInstruction}</Text>
          </YStack>
        ) : null}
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
        <Button
          label={
            speechInstruction.status === 'listening'
              ? 'Stop recording'
              : 'Record voice edit'
          }
          onPress={() => void speechInstruction.toggle()}
        />
      </YStack>
    </Screen>
  )
}
