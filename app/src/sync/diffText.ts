/**
 * Minimal text edit derived from comparing two strings.
 * `index`/`deleteCount`/`insert` map directly onto Y.Text delete + insert ops.
 */
export type TextEdit = {
  index: number
  deleteCount: number
  insert: string
}

/**
 * Compute the smallest single-range edit that turns `prev` into `next` by
 * trimming the common prefix and suffix. This keeps Yjs ops minimal so two
 * clients typing in different regions of the same document don't clobber each
 * other — only the genuinely changed span is deleted/inserted.
 *
 * Returns `null` when the strings are identical (no-op).
 */
export function diffText(prev: string, next: string): TextEdit | null {
  if (prev === next) return null

  const minLength = Math.min(prev.length, next.length)

  let start = 0
  while (start < minLength && prev[start] === next[start]) {
    start += 1
  }

  let endPrev = prev.length
  let endNext = next.length
  while (
    endPrev > start &&
    endNext > start &&
    prev[endPrev - 1] === next[endNext - 1]
  ) {
    endPrev -= 1
    endNext -= 1
  }

  return {
    index: start,
    deleteCount: endPrev - start,
    insert: next.slice(start, endNext),
  }
}
