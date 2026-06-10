import { useEffect, useState } from 'react'

import {
  createDocument,
  getIndexRoom,
  listDocuments,
  observeIndex,
  type DocumentMeta,
} from './documentStore'
import { onRoomSync } from './yClient'

export type UseDocumentIndex = {
  documents: DocumentMeta[]
  /** True once the index has synced from the server at least once. */
  synced: boolean
  /** Create a new document; returns its id for navigation. */
  createDocument: (title?: string) => string
}

/** Subscribe the Home screen to the live document index. */
export function useDocumentIndex(): UseDocumentIndex {
  const [documents, setDocuments] = useState<DocumentMeta[]>(() =>
    listDocuments()
  )
  const [synced, setSynced] = useState(() => getIndexRoom().synced)

  useEffect(() => {
    const unobserve = observeIndex(() => setDocuments(listDocuments()))
    const offSync = onRoomSync(getIndexRoom(), setSynced)
    // Catch any change between render and effect attachment.
    setDocuments(listDocuments())
    return () => {
      unobserve()
      offSync()
    }
  }, [])

  return { documents, synced, createDocument }
}
