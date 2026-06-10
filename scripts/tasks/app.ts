import {
  createTaskDirectoryName,
  extractSlugFromDirectoryName,
  extractTaskSlugFromFilePath,
  subtaskFrontmatterSchema,
  taskFrontmatterSchema,
  type TaskStatus,
} from './shared.js'
import type {
  CreateTaskInput,
  CreateTaskResult,
  TaskDocumentInput,
  TaskTreeNode,
  TaskScriptAdapter,
  ValidationResult,
} from './ports.js'

export async function createTask(
  adapter: TaskScriptAdapter,
  input: CreateTaskInput
): Promise<CreateTaskResult> {
  const existingTaskDirectories = await adapter.listTaskDirectories()
  const taskId = input.id ?? adapter.allocateTaskId(existingTaskDirectories)
  const taskDirectoryName = createTaskDirectoryName(taskId, input.title)
  const taskSlug = extractSlugFromDirectoryName(taskDirectoryName)
  const template = await adapter.readTaskTemplate()
  const today = adapter.now()

  const frontmatter = taskFrontmatterSchema.parse({
    id: taskId,
    title: input.title,
    slug: taskSlug,
    type: input.type ?? 'feature',
    status: input.status ?? 'open',
    created: today,
    updated: today,
    milestone: input.milestone ?? null,
  })

  const taskMarkdown = renderTaskMarkdown(template, frontmatter, input.title)
  const taskFilePath = await adapter.writeTask(taskDirectoryName, taskMarkdown)

  return {
    taskId,
    taskDirectoryName,
    taskFilePath,
  }
}

export async function validateDocuments(
  adapter: TaskScriptAdapter,
  targets: string[]
): Promise<ValidationResult> {
  const documents = await adapter.loadTaskDocuments(targets)
  const errors: string[] = []

  for (const document of documents) {
    try {
      validateDocument(document)
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      errors.push(`${document.path}: ${message}`)
    }
  }

  return {
    ok: errors.length === 0,
    errors,
  }
}

export async function listTaskLines(
  adapter: TaskScriptAdapter,
  statusFilter?: ReadonlySet<TaskStatus> | null
): Promise<string> {
  const tree = await adapter.loadTaskTree()
  const filtered = filterTaskTree(tree, statusFilter ?? null)
  return renderTaskTree(filtered)
}

export function renderTaskMarkdown(
  template: string,
  frontmatter: ReturnType<typeof taskFrontmatterSchema.parse>,
  title: string
): string {
  return template
    .replace(/^---\r?\n[\s\S]*?\r?\n---/m, renderFrontmatter(frontmatter))
    .replace(/^# \[Task Title\]$/m, `# ${title}`)
}

export function validateDocument(document: TaskDocumentInput): void {
  if (document.kind === 'task') {
    const frontmatter = taskFrontmatterSchema.parse(document.frontmatter)
    const expectedSlug = extractTaskSlugFromFilePath(document.path)

    if (frontmatter.slug !== expectedSlug) {
      throw new Error(
        `Task slug mismatch for ${document.path}: expected ${JSON.stringify(expectedSlug)}, received ${JSON.stringify(frontmatter.slug)}`
      )
    }

    return
  }

  subtaskFrontmatterSchema.parse(document.frontmatter)
}

export function filterTaskTree(
  nodes: TaskTreeNode[],
  filter: ReadonlySet<TaskStatus> | null
): TaskTreeNode[] {
  return nodes
    .map((node) => ({
      ...node,
      children: filterTaskTree(node.children, filter),
    }))
    .filter(
      (node) =>
        filter === null || filter.has(node.status) || node.children.length > 0
    )
}

const getStatusMark = (status: TaskTreeNode['status']): string => {
  switch (status) {
    case 'cancelled':
    case 'completed':
      return 'x'
    case 'blocked':
      return '!'
    case 'in-progress':
      return '~'
    case 'open':
      return ' '
  }
}

export function renderTaskTree(nodes: TaskTreeNode[], depth = 0): string {
  return nodes
    .map((node) => {
      const indent = '  '.repeat(depth)
      const statusMark = getStatusMark(node.status)
      const checkbox = `[${statusMark}]`
      const line = `${indent}- ${checkbox} ${node.id} ${node.title}`
      const renderedChildren = renderTaskTree(node.children, depth + 1)

      return renderedChildren ? `${line}\n${renderedChildren}` : line
    })
    .join('\n')
}

export function renderFrontmatter(
  frontmatter: ReturnType<typeof taskFrontmatterSchema.parse>
): string {
  return [
    '---',
    `id: ${JSON.stringify(frontmatter.id)}`,
    `title: ${JSON.stringify(frontmatter.title)}`,
    `slug: ${JSON.stringify(frontmatter.slug)}`,
    `type: ${JSON.stringify(frontmatter.type)}`,
    `status: ${JSON.stringify(frontmatter.status)}`,
    `milestone: ${frontmatter.milestone == null ? 'null' : JSON.stringify(frontmatter.milestone)}`,
    `created: ${JSON.stringify(frontmatter.created)}`,
    `updated: ${JSON.stringify(frontmatter.updated)}`,
    '---',
  ].join('\n')
}
