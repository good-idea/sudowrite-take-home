import { useCallback, useEffect, useRef, useState } from 'react'

import { roomForDocument } from './config'
import {
  applyText,
  getBodyText,
  getTitleText,
  updateDocumentMeta,
} from './documentStore'
import { acquireRoom, onRoomSync, releaseRoom, type Room } from './yClient'

export type UseDocument = {
  title: string
  body: string
  /** True once this document's room has synced from the server. */
  synced: boolean
  setTitle: (next: string) => void
  setBody: (next: string) => void
}

/**
 * Two-way bind a document's title/body to Yjs. Local edits are applied as
 * minimal Y.Text ops; remote edits re-render via the observer. Feature code
 * never touches Yjs directly.
 */
export function useDocument(id: string): UseDocument {
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [synced, setSynced] = useState(false)
  const roomRef = useRef<Room | null>(null)

  useEffect(() => {
    const name = roomForDocument(id)
    const room = acquireRoom(name)
    roomRef.current = room

    const titleText = getTitleText(room.doc)
    const bodyText = getBodyText(room.doc)

    const sync = () => {
      const nextTitle = titleText.toString()
      const nextBody = bodyText.toString()
      setTitle(nextTitle)
      setBody(nextBody)
      updateDocumentMeta(id, nextTitle, nextBody)
    }

    titleText.observe(sync)
    bodyText.observe(sync)
    const offSync = onRoomSync(room, setSynced)
    sync()

    return () => {
      titleText.unobserve(sync)
      bodyText.unobserve(sync)
      offSync()
      releaseRoom(name)
      roomRef.current = null
    }
  }, [id])

  const setTitleValue = useCallback((next: string) => {
    const room = roomRef.current
    if (room) applyText(getTitleText(room.doc), next)
  }, [])

  const setBodyValue = useCallback((next: string) => {
    const room = roomRef.current
    if (room) applyText(getBodyText(room.doc), next)
  }, [])

  return { title, body, synced, setTitle: setTitleValue, setBody: setBodyValue }
}
