import { requireOptionalNativeModule } from 'expo'
import { useCallback, useEffect, useState } from 'react'

import type {
  ExpoSpeechRecognitionErrorEvent,
  ExpoSpeechRecognitionNativeEventMap,
  ExpoSpeechRecognitionOptions,
  ExpoSpeechRecognitionResultEvent,
} from 'expo-speech-recognition'

export type SpeechInstructionStatus = 'idle' | 'listening' | 'error'

type SpeechInstructionError = {
  code: string
  message: string
}

export type UseSpeechInstructionResult = {
  status: SpeechInstructionStatus
  transcript: string
  capturedInstruction: string
  error: SpeechInstructionError | null
  start: () => Promise<void>
  stop: () => void
  toggle: () => Promise<void>
  reset: () => void
}

type SpeechRecognitionEventName = keyof ExpoSpeechRecognitionNativeEventMap
type SpeechRecognitionSubscription = { remove: () => void }
type SpeechRecognitionModule = {
  addListener: <TEventName extends SpeechRecognitionEventName>(
    eventName: TEventName,
    listener: (event: ExpoSpeechRecognitionNativeEventMap[TEventName]) => void
  ) => SpeechRecognitionSubscription
  isRecognitionAvailable: () => boolean
  supportsOnDeviceRecognition: () => boolean
  requestPermissionsAsync: () => Promise<{ granted: boolean }>
  start: (options: ExpoSpeechRecognitionOptions) => void
  stop: () => void
}

function getSpeechRecognitionModule(): SpeechRecognitionModule | null {
  return requireOptionalNativeModule<SpeechRecognitionModule>(
    'ExpoSpeechRecognition'
  )
}

function getNativeModuleUnavailableError(): SpeechInstructionError {
  return {
    code: 'native-module-unavailable',
    message:
      'Speech recognition is not in this dev build yet. Rebuild the app and open the new build.',
  }
}

function toSpeechInstructionError(
  event: ExpoSpeechRecognitionErrorEvent
): SpeechInstructionError {
  if (event.error === 'not-allowed') {
    return {
      code: event.error,
      message: 'Microphone or speech recognition permission was denied.',
    }
  }

  if (
    event.error === 'service-not-allowed' ||
    event.error === 'language-not-supported'
  ) {
    return {
      code: event.error,
      message: 'On-device speech recognition is not available on this device.',
    }
  }

  return {
    code: event.error,
    message: event.message || 'Speech recognition stopped unexpectedly.',
  }
}

export function useSpeechInstruction(): UseSpeechInstructionResult {
  const [status, setStatus] = useState<SpeechInstructionStatus>('idle')
  const [transcript, setTranscript] = useState('')
  const [capturedInstruction, setCapturedInstruction] = useState('')
  const [error, setError] = useState<SpeechInstructionError | null>(null)

  useEffect(() => {
    const module = getSpeechRecognitionModule()

    if (!module) {
      return undefined
    }

    const subscriptions = [
      module.addListener('start', () => {
        setStatus('listening')
        setError(null)
      }),
      module.addListener('end', () => {
        setStatus((currentStatus) =>
          currentStatus === 'error' ? currentStatus : 'idle'
        )
      }),
      module.addListener(
        'result',
        (event: ExpoSpeechRecognitionResultEvent) => {
          const nextTranscript = event.results[0]?.transcript ?? ''
          setTranscript(nextTranscript)

          if (event.isFinal && nextTranscript.trim().length > 0) {
            setCapturedInstruction(nextTranscript.trim())
          }
        }
      ),
      module.addListener('nomatch', () => {
        setStatus('error')
        setError({
          code: 'no-speech',
          message: 'No speech was recognized. Try speaking again.',
        })
      }),
      module.addListener('error', (event: ExpoSpeechRecognitionErrorEvent) => {
        setStatus('error')
        setError(toSpeechInstructionError(event))
      }),
    ]

    return () => {
      subscriptions.forEach((subscription) => subscription.remove())
    }
  }, [])

  const reset = useCallback(() => {
    setTranscript('')
    setCapturedInstruction('')
    setError(null)
    setStatus('idle')
  }, [])

  const stop = useCallback(() => {
    const module = getSpeechRecognitionModule()

    if (!module) {
      setStatus('error')
      setError(getNativeModuleUnavailableError())
      return
    }

    module.stop()
  }, [])

  const start = useCallback(async () => {
    setTranscript('')
    setCapturedInstruction('')
    setError(null)

    const module = getSpeechRecognitionModule()

    if (!module) {
      setStatus('error')
      setError(getNativeModuleUnavailableError())
      return
    }

    if (!module.isRecognitionAvailable()) {
      setStatus('error')
      setError({
        code: 'recognizer-unavailable',
        message: 'Speech recognition is not available on this device.',
      })
      return
    }

    try {
      const permission = await module.requestPermissionsAsync()

      if (!permission.granted) {
        setStatus('error')
        setError({
          code: 'not-allowed',
          message: 'Microphone or speech recognition permission was denied.',
        })
        return
      }

      setStatus('listening')
      module.start({
        addsPunctuation: true,
        continuous: false,
        interimResults: true,
        lang: 'en-US',
        // Prefer on-device recognition when the locale model is installed,
        // but fall back to Apple's recognizer service when it isn't
        // (e.g. simulators, or devices that haven't downloaded the model).
        requiresOnDeviceRecognition: module.supportsOnDeviceRecognition(),
      })
    } catch (startError) {
      setStatus('error')
      setError({
        code: 'start-failed',
        message:
          startError instanceof Error
            ? startError.message
            : 'Unable to start speech recognition.',
      })
    }
  }, [])

  const toggle = useCallback(async () => {
    if (status === 'listening') {
      stop()
      return
    }

    await start()
  }, [start, status, stop])

  return {
    status,
    transcript,
    capturedInstruction,
    error,
    start,
    stop,
    toggle,
    reset,
  }
}
