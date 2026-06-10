export type Document = {
  id: string
  title: string
  body: string
}

export const sampleProse = `The forest behind their house in upstate New York was Thomas's kingdom. He'd spent every summer day of his short life exploring its trails, cataloging its wildlife, building forts from fallen branches. When the car took him at the corner of Maple and Vine, Susan couldn't bear to look at the trees.

They were too full of her son.

For a year, the forest stood silent and empty. Then one spring morning, Susan heard the familiar patter of small feet running down the trailhead. She looked out the kitchen window and saw Thomas-no, she still couldn't bring herself to call him that-dashing into the woods with a net and a mason jar.`

/**
 * Seed content written to the server the first time the index is empty.
 * After that, documents live in Yjs (see `app/src/sync/`); this data is no
 * longer the source of truth.
 */
export const seedDocuments: Document[] = [
  {
    id: 'forest-kingdom',
    title: "Thomas's Kingdom",
    body: sampleProse,
  },
  {
    id: 'revision-notes',
    title: 'Revision Notes',
    body: 'Try a spoken instruction like “Replace Susan with Janet.” Later tasks will turn this placeholder into live speech capture, synced persistence, and trusted AI edits.',
  },
]
