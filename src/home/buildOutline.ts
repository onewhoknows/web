// src/home/buildOutline.ts
//
// Run with:  vite-node src/home/buildOutline.ts

import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { readFileSync, writeFileSync } from 'node:fs'
import type { Chapter, ChapterListItem } from '@src/home/home.types'

/**
 * Slugify heading text and de-dupe via a Map (O(1) per lookup).
 *   "Dependently Arisen"      -> "dependently-arisen"
 *   "Dependently Arisen" x2   -> "dependently-arisen-2"
 */
function slugify(text: string, counts: Map<string, number>): string {
  const base =
    text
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

function buildHaystack(title: string, listItems: ChapterListItem[]): string {
  const parts: string[] = [title.toLowerCase()]

  const walk = (xs: ChapterListItem[]): void => {
    for (const it of xs) {
      parts.push(it.text.toLowerCase())
      if (it.children.length) walk(it.children)
    }
  }
  walk(listItems)
  return parts.join('\n')
}

/**
 * Single linear pass over the markdown (O(n) in lines).
 * Recognizes:
 *   `# Title`  -> new chapter
 *   `- item`   -> list item (indent tracks nesting)
 * Nested items are resolved with a small indent stack so it's O(n) overall.
 */
function parseOutline(md: string): Chapter[] {
  let current: Chapter | null = null

  const chapters: Chapter[] = []
  const slugCounts = new Map<string, number>()
  const stack: { indent: number; bullet: ChapterListItem }[] = []

  for (const raw of md.split('\n')) {
    const line = raw.trimEnd()
    if (!line) continue

    if (line.startsWith('# ')) {
      const title = line.slice(2).trim().replace(/[*_`]/g, '')
      current = {
        slug: slugify(title, slugCounts),
        title,
        listItems: [],
        haystack: '', // filled once the chapter's tree is complete
      }
      chapters.push(current)
      stack.length = 0
      continue
    }

    const m = /^(\s*)-\s+(.*)$/.exec(line)
    if (!m || !current) continue

    const indent = m[1].length
    const item: ChapterListItem = { text: m[2].trim(), children: [] }

    while (stack.length && stack[stack.length - 1].indent >= indent) {
      stack.pop()
    }

    if (stack.length === 0) current.listItems.push(item)
    else stack[stack.length - 1].bullet.children.push(item)

    stack.push({ indent, bullet: item })
  }

  // Second O(n) pass: attach the precomputed search haystack per chapter.
  for (const ch of chapters) ch.haystack = buildHaystack(ch.title, ch.listItems)

  return chapters
}

// ─── Main ──────────────────────────────────────────────────────────

const here = dirname(fileURLToPath(import.meta.url))
const mdPath = resolve(here, 'outline.md')
const jsonPath = resolve(here, 'outline.json')

const md = readFileSync(mdPath, 'utf8')
const chapters = parseOutline(md)

writeFileSync(jsonPath, JSON.stringify(chapters, null, 2) + '\n')

const tally = (items: ChapterListItem[]): void => {
  for (const it of items) {
    tally(it.children)
  }
}
for (const ch of chapters) tally(ch.listItems)

console.log(
  `✅ Outline Built w/ ${chapters.length} chapters @ ${jsonPath}`
)

process.exit(0)
