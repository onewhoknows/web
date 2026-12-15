// web/src/home/bindHome.directive.test.ts

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import type { Chapter } from '@src/home/home.types'

const { MockHomeDirective } = vi.hoisted(() => ({
  MockHomeDirective: vi.fn(),
}))

vi.mock('@src/home/HomeDirective', () => ({
  HomeDirective: MockHomeDirective,
}))

describe('bindHome.directive', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('instantiates HomeDirective with the provided element and chapters', async () => {
    const { default: bindHome } = await import('./bindHome.directive.ts')

    const el = document.createElement('div')
    const chapters: Chapter[] = [
      {
        slug: 'chapter-one',
        title: 'Chapter One',
        listItems: [{ text: 'First item', children: [] }],
        haystack: 'chapter one\nfirst item',
      },
    ]

    bindHome(el, chapters)

    expect(MockHomeDirective).toHaveBeenCalledTimes(1)
    expect(MockHomeDirective).toHaveBeenCalledWith(el, chapters)
  })
})
