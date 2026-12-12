// web/src/home/HomeSearch.ts

import { query } from '@onewhoknows/dom'
import type { Chapter, ChapterSearchIndex } from '@src/home/home.types'


export class HomeSearch {
  cover: HTMLElement
  main: HTMLDivElement
  home: HTMLDivElement
  navList: HTMLOListElement
  belowCover: HTMLDivElement
  searchInput: HTMLInputElement
  noSearchResults: HTMLDivElement
  index: ChapterSearchIndex[] = []
  searchTimer: number | null = null
  /** Normalized form of the last applied query — lets us skip no-op passes. */
  #lastWordsKey: string | null = null
  /** Marks created by the current search, so we can undo exactly those. */
  #highlightedMarks: HTMLElement[] = []
  /** Where the viewport was last pinned by applySearch (drives scroll-on-flip). */
  #lastScrollTarget: ScrollTarget = 'cover'

  constructor(
    chapters: Chapter[],
    home: HTMLDivElement,
    searchInput: HTMLInputElement,
    main: HTMLDivElement,
    navList: HTMLOListElement,
    cover: HTMLElement
  ) {
    this.main = main
    this.home = home
    this.cover = cover
    this.navList = navList
    this.searchInput = searchInput
    this.belowCover = query<HTMLDivElement>('#below-cover').root(this.main).one()
    this.noSearchResults = query<HTMLDivElement>('#no-search-results').root(this.main).one()
    this.noSearchResults.classList.add('hidden')
    this.#initSearch(chapters)
  }

  #initSearch(chapters: Chapter[]) {
    this.index = this.#buildSearchIndex(chapters)
    this.searchInput.addEventListener('input', this.#onSearchInput)
    this.searchInput.addEventListener('keydown', this.#onSearchKeydown)
  }

  #buildSearchIndex(chapters: Chapter[]): ChapterSearchIndex[] {
    const index: ChapterSearchIndex[] = []
    const sections = query<HTMLElement>('.chapter').root(this.main).all()

    for (let i = 0; i < chapters.length; i++) {
      const ch = chapters[i]
      const section = sections[i]
      if (!section) continue

      const sidenavLi = (this.navList.children[i] as HTMLLIElement) ?? null

      const textEls: Element[] = []
      const h2 = query('h2').root(section).one()

      textEls.push(h2)
      section.querySelectorAll('li').forEach((li) => textEls.push(li))

      index.push({
        slug: ch.slug,
        section,
        sidenavLi,
        haystack: ch.haystack,
        textEls,
      })
    }
    return index
  }

  #onSearchInput = () => {
    if (this.searchTimer !== null) {
      clearTimeout(this.searchTimer)
    }

    this.searchTimer = window.setTimeout(() => {
      this.searchTimer = null
      this.applySearch(this.searchInput.value)
    }, 100);
  }

  #onSearchKeydown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault()

      if (this.searchTimer !== null) {
        clearTimeout(this.searchTimer)
        this.searchTimer = null
      }

      this.searchInput.value = ''
      this.applySearch('')
    }
  }

  applySearch(rawQuery: string) {
    const words = rawQuery.toLowerCase().split(/\s+/).filter(Boolean)
    const wordsKey = words.join(' ')

    // If the normalized query is unchanged there is literally nothing to do:
    // no display flips, no highlight changes, no scroll.
    if (wordsKey === this.#lastWordsKey) return
    this.#lastWordsKey = wordsKey

    const isFiltering = words.length > 0

    this.#unhighlightAll()

    let anyMatch = false

    for (let i = 0; i < this.index.length; i++) {
      const ci = this.index[i]
      const matches = !isFiltering || words.every((w) => ci.haystack.includes(w))
      if (matches) anyMatch = true

      // Only touch the DOM when the value actually changes.
      const display = matches ? '' : 'none'
      if (ci.section.style.display !== display) ci.section.style.display = display
      if (ci.sidenavLi && ci.sidenavLi.style.display !== display) ci.sidenavLi.style.display = display

      if (isFiltering && matches) {
        for (let j = 0; j < ci.textEls.length; j++) {
          this.#highlightEl(ci.textEls[j], words)
        }
      }
    }

    // Show the "no results" panel only when filtering produced zero matches.
    this.noSearchResults.classList.toggle('hidden', !(isFiltering && !anyMatch))

    // Scroll target:
    //   - not filtering            -> cover (top of page)
    //   - filtering, no results    -> cover (top of page)
    //   - filtering, has results   -> below-cover (where the results live)
    // Only scroll when the target actually flips, so mid-search typing and
    // manual scrolling aren't disturbed.
    const scrollTarget: ScrollTarget = isFiltering && anyMatch ? 'below-cover' : 'cover'

    if (scrollTarget !== this.#lastScrollTarget) {
      this.#lastScrollTarget = scrollTarget;
      (scrollTarget === 'below-cover' ? this.belowCover : this.cover).scrollIntoView({ behavior: 'instant', block: 'start' })
    }
  }

  #unhighlightAll() {
    const marks = this.#highlightedMarks
    if (marks.length === 0) return
    this.#highlightedMarks = []

    const parents = new Set<Node>()

    for (let i = 0; i < marks.length; i++) {
      const m = marks[i]
      const p = m.parentNode
      if (!p) continue
      while (m.firstChild) p.insertBefore(m.firstChild, m)
      p.removeChild(m)
      parents.add(p)
    }

    parents.forEach((p) => (p as Element).normalize())
  }

  #highlightEl(el: Element, words: string[]) {
    // Snapshot first: replaceChild mutates the live childNodes list.
    for (const node of Array.from(el.childNodes)) {
      if (node.nodeType === Node.TEXT_NODE) {
        this.#highlightTextNode(node as Text, words)
      }
    }
  }

  #highlightTextNode(node: Text, words: string[]) {
    const text = node.data
    if (!text) return

    const lower = text.toLowerCase()
    let intervals: Array<[number, number]> | null = null

    for (let w = 0; w < words.length; w++) {
      const word = words[w]
      const wlen = word.length
      if (!wlen) continue

      let from = 0

      while (from <= lower.length - wlen) {
        const idx = lower.indexOf(word, from)
        if (idx === -1) break
        if (!intervals) intervals = []
        intervals.push([idx, idx + wlen])
        from = idx + wlen
      }
    }
    if (!intervals) return

    intervals.sort((a, b) => a[0] - b[0])

    const frag = document.createDocumentFragment()
    let pos = 0
    let i = 0

    while (i < intervals.length) {
      const start = intervals[i][0]
      let end = intervals[i][1]

      while (i + 1 < intervals.length && intervals[i + 1][0] <= end) {
        i++
        if (intervals[i][1] > end) end = intervals[i][1]
      }

      if (start > pos) frag.appendChild(document.createTextNode(text.slice(pos, start)))

      const mark = document.createElement('mark')
      mark.dataset.search = ''
      mark.textContent = text.slice(start, end)
      frag.appendChild(mark)
      this.#highlightedMarks.push(mark)

      pos = end
      i++
    }

    if (pos < text.length) {
      frag.appendChild(document.createTextNode(text.slice(pos)))
    }

    node.parentNode!.replaceChild(frag, node)
  }
}


type ScrollTarget = 'cover' | 'below-cover'
