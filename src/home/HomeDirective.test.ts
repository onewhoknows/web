// @vitest-environment jsdom

// web/src/home/HomeDirective.test.ts

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { HomeDirective } from './HomeDirective.ts'
import type { Chapter } from '@src/home/home.types'

type ObserverCallback = (entries: Array<{ isIntersecting: boolean }>) => void

function createHomeDom() {
  document.body.innerHTML = ''

  const home = document.createElement('div')
  home.innerHTML = `
    <header id="cover"></header>
    <nav id="sidenav">
      <ol>
        <li><a data-sidenav-anchor href="#ch-1">Chapter 1</a></li>
      </ol>
    </nav>
    <button id="nav-toggle" type="button">Menu</button>
    <input id="search-input" type="search" />
    <button id="search-toggle" type="button">
      <svg></svg>
    </button>
    <button id="search-input-hide" type="button">Hide</button>
    <div id="main">
      <div id="below-cover"></div>
      <div id="no-search-results"></div>
      <section class="chapter">
        <h2>Chapter One</h2>
        <ul>
          <li>First item</li>
        </ul>
      </section>
    </div>
  `

  document.body.appendChild(home)
  return {
    home,
    cover: home.querySelector<HTMLElement>('#cover')!,
    sidenav: home.querySelector<HTMLElement>('#sidenav')!,
    navList: home.querySelector<HTMLOListElement>('#sidenav ol')!,
    navToggle: home.querySelector<HTMLButtonElement>('#nav-toggle')!,
    searchInput: home.querySelector<HTMLInputElement>('#search-input')!,
    searchIcon: home.querySelector<SVGSVGElement>('#search-toggle svg')!,
    searchToggle: home.querySelector<HTMLButtonElement>('#search-toggle')!,
    searchInputHide: home.querySelector<HTMLButtonElement>('#search-input-hide')!,
    main: home.querySelector<HTMLDivElement>('#main')!,
    anchor: home.querySelector<HTMLAnchorElement>('[data-sidenav-anchor]')!,
  }
}

function sampleChapters(): Chapter[] {
  return [
    {
      slug: 'chapter-one',
      title: 'Chapter One',
      listItems: [{ text: 'First item', children: [] }],
      haystack: 'chapter one\nfirst item',
    },
  ]
}

describe('HomeDirective', () => {
  let observerCallback: ObserverCallback | null
  let observedTarget: Element | null
  let observerOptions: IntersectionObserverInit | undefined

  beforeEach(() => {
    vi.useFakeTimers()
    observerCallback = null
    observedTarget = null
    observerOptions = undefined

    Element.prototype.scrollIntoView = vi.fn()

    Object.defineProperty(window, 'innerWidth', {
      value: 1024,
      writable: true,
      configurable: true,
    })

    class MockIntersectionObserver {
      observe = vi.fn((target: Element) => {
        observedTarget = target
      })
      unobserve = vi.fn()
      disconnect = vi.fn()

      constructor(cb: ObserverCallback, options?: IntersectionObserverInit) {
        observerCallback = cb
        observerOptions = options
      }
    }

    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver)
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  it('initializes elements, desktop sidenav visibility, home datasets, and intersection observer', () => {
    const { home, main, cover, navToggle } = createHomeDom()

    const directive = new HomeDirective(home, sampleChapters())

    expect(directive.home).toBe(home)
    expect(directive.main).toBe(main)
    expect(directive.cover).toBe(cover)
    expect(navToggle.getAttribute('aria-expanded')).toBe('true')
    expect(home.dataset.isSidenavVisible).toBe('true')
    expect(home.dataset.isVisible).toBe('true')
    expect(home.dataset.supportTransition).toBeUndefined()

    vi.advanceTimersByTime(20)
    expect(home.dataset.supportTransition).toBe('true')

    expect(observerOptions).toEqual({ root: main, threshold: 0 })
    expect(observedTarget).toBe(cover)

    observerCallback?.([{ isIntersecting: false }])
    expect(home.dataset.isCoverPast).toBe('true')

    observerCallback?.([{ isIntersecting: true }])
    expect(home.dataset.isCoverPast).toBe('false')
  })

  it('does not auto-open sidenav when initial viewport width is 780px or less', () => {
    Object.defineProperty(window, 'innerWidth', {
      value: 780,
      writable: true,
      configurable: true,
    })
    const { home, navToggle } = createHomeDom()

    new HomeDirective(home, sampleChapters())

    expect(navToggle.getAttribute('aria-expanded')).toBeNull()
    expect(home.dataset.isSidenavVisible).toBeUndefined()
  })

  it('toggles search visibility and focuses input when opened via searchToggle or child svg', () => {
    const { home, searchInput, searchIcon, searchToggle } = createHomeDom()
    const focusSpy = vi.spyOn(searchInput, 'focus')

    new HomeDirective(home, sampleChapters())

    searchIcon.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(searchInput.dataset.isVisible).toBe('true')
    expect(searchToggle.dataset.isInputVisible).toBe('true')
    expect(focusSpy).toHaveBeenCalledTimes(1)

    searchToggle.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(searchInput.dataset.isVisible).toBe('false')
    expect(searchToggle.dataset.isInputVisible).toBe('false')
  })

  it('hides search and clears active search filter only when searchInput has a value', () => {
    const { home, searchInput, searchInputHide, main } = createHomeDom()
    const directive = new HomeDirective(home, sampleChapters())
    const applySearchSpy = vi.spyOn(directive.search, 'applySearch')

    // Empty input: hiding does not invoke applySearch
    searchInputHide.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(searchInput.dataset.isVisible).toBe('false')
    expect(applySearchSpy).not.toHaveBeenCalled()

    // Populated input with active filter: hiding clears value and resets search
    searchInput.value = 'first'
    directive.search.applySearch('first')
    expect(main.querySelectorAll('mark')).toHaveLength(1)
    applySearchSpy.mockClear()

    searchInputHide.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(searchInput.value).toBe('')
    expect(applySearchSpy).toHaveBeenCalledWith('')
    expect(main.querySelectorAll('mark')).toHaveLength(0)
  })

  it('toggles sidenav and hides search when navToggle is clicked', () => {
    const { home, navToggle, searchInput } = createHomeDom()
    new HomeDirective(home, sampleChapters())

    searchInput.dataset.isVisible = 'true'
    navToggle.click()

    expect(navToggle.getAttribute('aria-expanded')).toBe('false')
    expect(home.dataset.isSidenavVisible).toBe('false')
    expect(searchInput.dataset.isVisible).toBe('false')

    navToggle.click()
    expect(navToggle.getAttribute('aria-expanded')).toBe('true')
    expect(home.dataset.isSidenavVisible).toBe('true')
  })

  it('closes sidenav on mobile when clicking a sidenav anchor or outside sidenav', () => {
    Object.defineProperty(window, 'innerWidth', {
      value: 500,
      writable: true,
      configurable: true,
    })
    const { home, navToggle, anchor, cover } = createHomeDom()
    new HomeDirective(home, sampleChapters())

    // Open sidenav manually on mobile
    navToggle.click()
    expect(home.dataset.isSidenavVisible).toBe('true')

    // Clicking anchor with [data-sidenav-anchor] closes sidenav
    anchor.click()
    expect(home.dataset.isSidenavVisible).toBe('false')
    expect(navToggle.getAttribute('aria-expanded')).toBe('false')

    // Re-open and click outside sidenav (e.g. cover)
    navToggle.click()
    expect(home.dataset.isSidenavVisible).toBe('true')

    cover.click()
    expect(home.dataset.isSidenavVisible).toBe('false')
  })

  it('ignores click events when event target is null', () => {
    const { home, navToggle } = createHomeDom()
    new HomeDirective(home, sampleChapters())

    const clickEvent = new MouseEvent('click', { bubbles: true })
    Object.defineProperty(clickEvent, 'target', { value: null })

    expect(() => document.dispatchEvent(clickEvent)).not.toThrow()
    expect(home.dataset.isSidenavVisible).toBe('true')
    expect(navToggle.getAttribute('aria-expanded')).toBe('true')
  })
})
