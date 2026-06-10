import { describe, expect, it } from 'vitest'

import { diffText } from './diffText'

/** Apply an edit the same way the Y.Text binding does, for round-trip checks. */
function applyEdit(prev: string, next: string): string {
  const edit = diffText(prev, next)
  if (!edit) return prev
  const head = prev.slice(0, edit.index)
  const tail = prev.slice(edit.index + edit.deleteCount)
  return head + edit.insert + tail
}

describe('diffText', () => {
  it('returns null for identical strings', () => {
    expect(diffText('hello', 'hello')).toBeNull()
  })

  it('detects a pure insertion in the middle', () => {
    expect(diffText('hello world', 'hello brave world')).toEqual({
      index: 6,
      deleteCount: 0,
      insert: 'brave ',
    })
  })

  it('detects appending to the end', () => {
    expect(diffText('hello', 'hello!')).toEqual({
      index: 5,
      deleteCount: 0,
      insert: '!',
    })
  })

  it('detects prepending to the start', () => {
    expect(diffText('world', 'hello world')).toEqual({
      index: 0,
      deleteCount: 0,
      insert: 'hello ',
    })
  })

  it('detects a pure deletion', () => {
    expect(diffText('hello brave world', 'hello world')).toEqual({
      index: 6,
      deleteCount: 6,
      insert: '',
    })
  })

  it('detects a replacement of a middle span', () => {
    expect(diffText('Replace Susan here', 'Replace Janet here')).toEqual({
      index: 8,
      deleteCount: 5,
      insert: 'Janet',
    })
  })

  it('handles clearing the whole string', () => {
    expect(diffText('hello', '')).toEqual({
      index: 0,
      deleteCount: 5,
      insert: '',
    })
  })

  it('handles repeated characters without overlapping prefix/suffix', () => {
    const edit = diffText('aaa', 'aa')
    expect(edit).not.toBeNull()
    expect(edit!.deleteCount).toBe(1)
    expect(edit!.insert).toBe('')
  })

  it.each([
    ['', 'hello'],
    ['hello', 'hello world'],
    ['hello world', 'hello'],
    ['The quick brown fox', 'The lazy brown dog'],
    ['abcabc', 'abXabc'],
  ])('round-trips %j -> %j', (prev, next) => {
    expect(applyEdit(prev, next)).toBe(next)
  })
})
