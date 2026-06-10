import path from 'node:path'
import { parseArgs } from 'node:util'
import { createTask } from './app.js'
import { nodeTaskAdapter } from './node-adapter.js'

// pnpm forwards the `--` separator into argv (npm strips it). Node's
// parseArgs treats `--` as a hard terminator, pushing every following token
// (including our flags) into positionals. Drop a single leading `--` so the
// documented `pnpm run task:create -- "Title" --type=...` form parses flags.
const rawArgs = process.argv.slice(2)
if (rawArgs[0] === '--') rawArgs.shift()

const { values, positionals } = parseArgs({
  args: rawArgs,
  options: {
    id: { type: 'string' },
    type: { type: 'string' },
    status: { type: 'string' },
    milestone: { type: 'string' },
  },
  allowPositionals: true,
})

const title = positionals.join(' ').trim()

async function main() {
  if (!title) {
    throw new Error(
      'A task title is required. Example: npm run task:create -- "Add task scripts"'
    )
  }

  const result = await createTask(nodeTaskAdapter, {
    id: values.id,
    title,
    type: values.type,
    status: values.status,
    milestone: values.milestone ?? null,
  })

  console.log(
    `Created ${path.relative(process.cwd(), path.join('docs/tasks', result.taskDirectoryName))}`
  )
  console.log(`  ${path.relative(process.cwd(), result.taskFilePath)}`)
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error)
  console.error(`task:create failed: ${message}`)
  process.exitCode = 1
})
