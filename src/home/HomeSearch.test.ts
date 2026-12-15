// @vitest-environment jsdom

// web/src/home/HomeSearch.test.ts

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { HomeSearch } from './HomeSearch.ts'
import type { Chapter } from '@src/home/home.types'

function createDom(chapterCount = 2) {
  document.body.innerHTML = ''

  const home = document.createElement('div')
  const cover = document.createElement('header')
  cover.scrollIntoView = vi.fn()

  const searchInput = document.createElement('input')
  searchInput.type = 'search'

  const navList = document.createElement('ol')

  const main = document.createElement('div')
  const belowCover = document.createElement('div')
  belowCover.id = 'below-cover'
  belowCover.scrollIntoView = vi.fn()

  const noSearchResults = document.createElement('div')
  noSearchResults.id = 'no-search-results'

  main.appendChild(belowCover)
  main.appendChild(noSearchResults)

  for (let i = 0; i < chapterCount; i++) {
    const li = document.createElement('li')
    li.textContent = `Nav ${i + 1}`
    navList.appendChild(li)

    const section = document.createElement('section')
    section.className = 'chapter'

    const h2 = document.createElement('h2')
    h2.textContent = i === 0 ? 'Empty Causes' : 'Dependent Origination'

    const ul = document.createElement('ul')
    const li1 = document.createElement('li')
    li1.textContent = i === 0 ? 'Emptiness is form' : 'Conditions arise together'
    const li2 = document.createElement('li')
    li2.textContent = i === 0 ? 'Form is emptiness' : 'Nothing exists alone'
    ul.appendChild(li1)
    ul.appendChild(li2)

    section.appendChild(h2)
    section.appendChild(ul)
    main.appendChild(section)
  }

  home.appendChild(cover)
  home.appendChild(searchInput)
  home.appendChild(navList)
  home.appendChild(main)
  document.body.appendChild(home)

  return { home, cover, searchInput, navList, main, belowCover, noSearchResults }
}

function sampleChapters(): Chapter[] {
  return [
    {
      slug: 'empty-causes',
      title: 'Empty Causes',
      listItems: [],
      haystack: 'empty causes\nemptiness is form\nform is emptiness',
    },
    {
      slug: 'dependent-origination',
      title: 'Dependent Origination',
      listItems: [],
      haystack: 'dependent origination\nconditions arise together\nnothing exists alone',
    },
  ]
}

describe('HomeSearch', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  it('builds search index, hides noSearchResults initially, and skips extra sections when chapters are fewer', () => {
    const { home, searchInput, navList, main } = createDom(3)
    const cover = home.querySelector('header')!
    const chapters = sampleChapters()

    const search = new HomeSearch(chapters, home, searchInput, main, navList, cover)

    expect(search.index).toHaveLength(2)
    expect(search.index[0].slug).toBe('empty-causes')
    expect(search.index[0].textEls).toHaveLength(3) // h2 + 2 li
    expect(search.noSearchResults.classList.contains('hidden')).toBe(true)
  })

  it('handles chapters without a corresponding sidenav li and skips empty text nodes', () => {
    const { home, searchInput, navList, main } = createDom(1)
    const cover = home.querySelector('header')!
    navList.innerHTML = ''

    const h2 = main.querySelector('h2')!
    h2.insertBefore(document.createTextNode(''), h2.firstChild)

    const chapters: Chapter[] = [
      {
        slug: 'solo',
        title: 'Empty Causes',
        listItems: [],
        haystack: 'empty causes\nemptiness is form\nform is emptiness',
      },
    ]

    const search = new HomeSearch(chapters, home, searchInput, main, navList, cover)
    expect(search.index[0].sidenavLi).toBeNull()

    search.applySearch('emptiness')
    expect(main.querySelectorAll('mark')).toHaveLength(2)
  })

  it('filters matching and non-matching chapters, highlights overlapping/adjacent matches, and scrolls to below-cover', () => {
    const { home, searchInput, navList, main, belowCover } = createDom(2)
    const cover = home.querySelector('header')!
    const search = new HomeSearch(sampleChapters(), home, searchInput, main, navList, cover)

    search.applySearch('empty emp')

    const sections = main.querySelectorAll<HTMLElement>('section.chapter')
    const navItems = navList.querySelectorAll<HTMLLIElement>('li')

    expect(sections[0].style.display).toBe('')
    expect(navItems[0].style.display).toBe('')
    expect(sections[1].style.display).toBe('none')
    expect(navItems[1].style.display).toBe('none')

    const marks = Array.from(sections[0].querySelectorAll<HTMLElement>('mark[data-search=""]'))
    expect(marks.map((m) => m.textContent)).toEqual(['Empty', 'Emp', 'emp'])
    expect(belowCover.scrollIntoView).toHaveBeenCalledTimes(1)
    expect(belowCover.scrollIntoView).toHaveBeenCalledWith({ behavior: 'instant', block: 'start' })
    expect(search.noSearchResults.classList.contains('hidden')).toBe(true)
  })

  it('skips work when normalized query is unchanged', () => {
    const { home, searchInput, navList, main, belowCover } = createDom(2)
    const cover = home.querySelector('header')!
    const search = new HomeSearch(sampleChapters(), home, searchInput, main, navList, cover)

    search.applySearch('  EMPTY   form  ')
    expect(belowCover.scrollIntoView).toHaveBeenCalledTimes(1)

    search.applySearch('empty form')
    expect(belowCover.scrollIntoView).toHaveBeenCalledTimes(1)
  })

  it('shows noSearchResults and scrolls back to cover when filtering yields zero matches', () => {
    const { home, searchInput, navList, main, belowCover } = createDom(2)
    const cover = home.querySelector('header')!
    const search = new HomeSearch(sampleChapters(), home, searchInput, main, navList, cover)

    search.applySearch('emptiness')
    expect(belowCover.scrollIntoView).toHaveBeenCalledTimes(1)

    search.applySearch('nonexistent-term')
    expect(search.noSearchResults.classList.contains('hidden')).toBe(false)
    expect(cover.scrollIntoView).toHaveBeenCalledTimes(1)
    expect(cover.scrollIntoView).toHaveBeenCalledWith({ behavior: 'instant', block: 'start' })

    const sections = main.querySelectorAll<HTMLElement>('section.chapter')
    expect(sections[0].style.display).toBe('none')
    expect(sections[1].style.display).toBe('none')
  })

  it('unhighlights marks, normalizes text nodes, and restores all chapters when cleared', () => {
    const { home, searchInput, navList, main } = createDom(2)
    const cover = home.querySelector('header')!
    const search = new HomeSearch(sampleChapters(), home, searchInput, main, navList, cover)

    search.applySearch('emptiness')
    expect(main.querySelectorAll('mark')).toHaveLength(2)

    search.applySearch('')
    expect(main.querySelectorAll('mark')).toHaveLength(0)

    const firstLi = main.querySelectorAll('li')[0]
    expect(firstLi.childNodes).toHaveLength(1)
    expect(firstLi.textContent).toBe('Emptiness is form')

    const sections = main.querySelectorAll<HTMLElement>('section.chapter')
    expect(sections[0].style.display).toBe('')
    expect(sections[1].style.display).toBe('')
  })

  it('skips chapters without a matching section and handles non-text child nodes', () => {
    const { home, searchInput, navList, main } = createDom(1)
    const cover = home.querySelector('header')!

    const h2 = main.querySelector('h2')!
    const badge = document.createElement('span')
    badge.textContent = 'badge'
    h2.appendChild(badge)

    const twoChapters: Chapter[] = [
      ...sampleChapters(),
    ]

    const search = new HomeSearch(twoChapters, home, searchInput, main, navList, cover)
    expect(search.index).toHaveLength(1)

    search.applySearch('empty')
    expect(h2.querySelectorAll('mark')).toHaveLength(1)
    expect(badge.textContent).toBe('badge')
  })

  it('handles nested intervals where a later match ends before the merged end, and exact-end matches', () => {
    const { home, searchInput, navList, main } = createDom(2)
    const cover = home.querySelector('header')!
    const search = new HomeSearch(sampleChapters(), home, searchInput, main, navList, cover)

    // "emptiness" [0, 9] and "emp" [0, 3] overlap with second ending inside first
    search.applySearch('emptiness emp')
    const sections = main.querySelectorAll<HTMLElement>('section.chapter')
    const marks = Array.from(sections[0].querySelectorAll('mark'))
    expect(marks.map((m) => m.textContent)).toEqual(['Emp', 'Emptiness', 'emptiness'])

    // "form" sits right at the end of "Emptiness is form" (pos === text.length)
    search.applySearch('form')
    const firstLi = sections[0].querySelectorAll('li')[0]
    const endMarks = Array.from(firstLi.querySelectorAll('mark'))
    expect(endMarks.map((m) => m.textContent)).toEqual(['form'])
  })

  it('extends merged intervals when a later match ends further and appends trailing text after a match', () => {
    const { home, searchInput, navList, main } = createDom(2)
    const cover = home.querySelector('header')!
    const search = new HomeSearch(sampleChapters(), home, searchInput, main, navList, cover)

    // "emp" [0, 3] merges with "emptiness" [0, 9], extending end from 3 to 9
    search.applySearch('emp emptiness')
    const firstLi = main.querySelectorAll('li')[0]
    expect(Array.from(firstLi.querySelectorAll('mark')).map((m) => m.textContent)).toEqual([
      'Emptiness',
    ])

    // "empty" matches at start of "Empty Causes" (length 12), leaving trailing text " Causes"
    search.applySearch('empty')
    const firstH2 = main.querySelectorAll('h2')[0]
    expect(firstH2.textContent).toBe('Empty Causes')
    expect(Array.from(firstH2.querySelectorAll('mark')).map((m) => m.textContent)).toEqual([
      'Empty',
    ])
  })

  it('extends merged end when a later overlapping interval starts inside an earlier one and ends further', () => {
    const { home, searchInput, navList, main } = createDom(2)
    const cover = home.querySelector('header')!
    const search = new HomeSearch(sampleChapters(), home, searchInput, main, navList, cover)

    // In "Emptiness is form":
    //   "empt" -> [0, 4]
    //   "tine" -> [3, 7] (3 <= 4 overlaps, and 7 > 4 extends end)
    search.applySearch('empt tine')

    const firstLi = main.querySelectorAll('li')[0]
    expect(Array.from(firstLi.querySelectorAll('mark')).map((m) => m.textContent)).toEqual([
      'Emptine',
    ])
  })

  it('preserves existing display styles on subsequent filters and handles Escape without an active timer', () => {
    const { home, searchInput, navList, main } = createDom(2)
    const cover = home.querySelector('header')!
    const search = new HomeSearch(sampleChapters(), home, searchInput, main, navList, cover)

    search.applySearch('empty')
    search.applySearch('emptiness')

    const sections = main.querySelectorAll<HTMLElement>('section.chapter')
    expect(sections[0].style.display).toBe('')
    expect(sections[1].style.display).toBe('none')

    // Escape when searchTimer is already null
    expect(search.searchTimer).toBeNull()
    searchInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }))
    expect(sections[1].style.display).toBe('')
  })

  it('handles non-overlapping matches within the same text node', () => {
    const { home, searchInput, navList, main } = createDom(2)
    const cover = home.querySelector('header')!
    const search = new HomeSearch(sampleChapters(), home, searchInput, main, navList, cover)

    // In "Emptiness is form": "emptiness" is [0, 9] and "form" is [13, 17] (13 <= 9 is false)
    search.applySearch('emptiness form')

    const firstLi = main.querySelectorAll('li')[0]
    expect(Array.from(firstLi.querySelectorAll('mark')).map((m) => m.textContent)).toEqual([
      'Emptiness',
      'form',
    ])
  })

  

  it('handles detached marks safely during unhighlight', () => {
    const { home, searchInput, navList, main } = createDom(2)
    const cover = home.querySelector('header')!
    const search = new HomeSearch(sampleChapters(), home, searchInput, main, navList, cover)

    search.applySearch('emptiness')
    const mark = main.querySelector('mark')!
    mark.remove()

    expect(() => search.applySearch('')).not.toThrow()
  })

  it('debounces input events by 100ms and resets timer on rapid typing', () => {
    const { home, searchInput, navList, main } = createDom(2)
    const cover = home.querySelector('header')!
    new HomeSearch(sampleChapters(), home, searchInput, main, navList, cover)

    searchInput.value = 'emp'
    searchInput.dispatchEvent(new Event('input'))

    vi.advanceTimersByTime(60)
    expect(main.querySelectorAll('mark')).toHaveLength(0)

    searchInput.value = 'emptiness'
    searchInput.dispatchEvent(new Event('input'))

    vi.advanceTimersByTime(60)
    expect(main.querySelectorAll('mark')).toHaveLength(0)

    vi.advanceTimersByTime(40)
    expect(main.querySelectorAll('mark')).toHaveLength(2)
  })

  it('clears search input, cancels pending timer, and applies empty search on Escape keydown', () => {
    const { home, searchInput, navList, main } = createDom(2)
    const cover = home.querySelector('header')!
    const search = new HomeSearch(sampleChapters(), home, searchInput, main, navList, cover)

    searchInput.value = 'emptiness'
    searchInput.dispatchEvent(new Event('input'))
    expect(search.searchTimer).not.toBeNull()

    const escEvent = new KeyboardEvent('keydown', { key: 'Escape', cancelable: true })
    searchInput.dispatchEvent(escEvent)

    expect(escEvent.defaultPrevented).toBe(true)
    expect(search.searchTimer).toBeNull()
    expect(searchInput.value).toBe('')
    expect(main.querySelectorAll('mark')).toHaveLength(0)

    // Advancing past original timer should not re-apply old query
    vi.advanceTimersByTime(200)
    expect(main.querySelectorAll('mark')).toHaveLength(0)
  })

  it('ignores non-Escape keydown events', () => {
    const { home, searchInput, navList, main } = createDom(2)
    const cover = home.querySelector('header')!
    new HomeSearch(sampleChapters(), home, searchInput, main, navList, cover)

    searchInput.value = 'emptiness'
    const enterEvent = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true })
    searchInput.dispatchEvent(enterEvent)

    expect(enterEvent.defaultPrevented).toBe(false)
    expect(main.querySelectorAll('mark')).toHaveLength(0)
  })
})
