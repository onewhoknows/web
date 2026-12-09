// web/src/home/parseOutline.ts

/**
 * Single linear pass over the markdown (O(n) in lines).
 * Recognizes:
 *   `# Title`  -> new chapter
 *   `- item`   -> list item (indent tracks nesting)
 * Nested items are resolved with a small indent stack so it's O(n) overall.
 */
export function parseOutline(md: string): Chapter[] {
  let current: Chapter | null = null

  const chapters: Chapter[] = []
  const slugCounts = new Map<string, number>()
  const stack: { indent: number; item: OutlineItem }[] = []

  for (const raw of md.split('\n')) {
    const line = raw.replace(/\s+$/, '')
    if (!line) continue

    if (line.startsWith('# ')) {
      const title = line.slice(2).trim().replace(/[*_`]/g, '')
      current = { slug: slugify(title, slugCounts), title, items: [] }
      chapters.push(current)
      stack.length = 0
      continue
    }

    const m = /^(\s*)-\s+(.*)$/.exec(line)
    if (!m || !current) continue

    const indent = m[1].length
    const item: OutlineItem = { text: m[2].trim(), children: [] }

    // Pop siblings / deeper items until we find a real parent.
    while (stack.length && stack[stack.length - 1].indent >= indent) stack.pop()

    if (stack.length === 0) current.items.push(item)
    else stack[stack.length - 1].item.children.push(item)

    stack.push({ indent, item })
  }

  return chapters
}


/**
 * Slugify heading text and de-dupe via a Map (O(1) per lookup).
 * "Dependently Arisen"      -> "dependently-arisen"
 * "Dependently Arisen" x2   -> "dependently-arisen-2"
 */
function slugify(text: string, counts: Map<string, number>): string {
  const base = text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'section'

  const n = counts.get(base) ?? 0
  counts.set(base, n + 1)

  return n === 0 ? base : `${base}-${n + 1}`
}


type Chapter = {
  slug: string
  title: string
  items: OutlineItem[]
}


export type OutlineItem = {
  text: string
  children: OutlineItem[]
}
