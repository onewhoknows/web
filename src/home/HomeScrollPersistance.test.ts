// @vitest-environment jsdom

// web/src/home/HomeScrollPersistance.test.ts

import { HomeScrollPersistance } from './HomeScrollPersistance.ts'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

function createElements() {
  const main = document.createElement('div')
  const navList = document.createElement('ol')
  document.body.innerHTML = ''
  document.body.appendChild(main)
  document.body.appendChild(navList)
  return { main, navList }
}

function setLocation(pathname: string, search = '', hash = '') {
  const url = `${pathname}${search}${hash}`
  window.history.replaceState(null, '', url)
}

describe('HomeScrollPersistance', () => {
  let rafCallbacks: FrameRequestCallback[]
  let rafIdCounter: number
  let fontsReadyResolve!: () => void
  let fontsReadyPromise: Promise<void>

  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-14T12:00:00.000Z'))
    sessionStorage.clear()
    setLocation('/', '', '')

    rafCallbacks = []
    rafIdCounter = 0
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      rafIdCounter += 1
      rafCallbacks.push(cb)
      return rafIdCounter
    })

    fontsReadyPromise = new Promise<void>((resolve) => {
      fontsReadyResolve = resolve
    })
    Object.defineProperty(document, 'fonts', {
      value: { ready: fontsReadyPromise },
      configurable: true,
    })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    document.body.innerHTML = ''
    sessionStorage.clear()
  })

  function flushRafs() {
    while (rafCallbacks.length > 0) {
      const batch = [...rafCallbacks]
      rafCallbacks = []
      for (const cb of batch) {
        cb(performance.now())
      }
    }
  }

  it('initializes stateKey from location pathname and search with empty savedState when none exists', () => {
    setLocation('/guide', '?tab=intro')
    const { main, navList } = createElements()

    const instance = new HomeScrollPersistance(main, navList)

    expect(instance.stateKey).toBe('home:scroll:/guide?tab=intro')
    expect(instance.savedState).toBeNull()
    expect(instance.suppressScrollUntil).toBe(Date.now() + 100)
  })

  it('ignores malformed JSON in sessionStorage', () => {
    setLocation('/')
    sessionStorage.setItem('home:scroll:/', '{not-valid-json')
    const { main, navList } = createElements()

    const instance = new HomeScrollPersistance(main, navList)

    expect(instance.savedState).toBeNull()
  })

  it('restores main scrollTop and navTop when scrollTs is greater than 0 and greater than hashTs', () => {
    setLocation('/', '', '#section-a')
    const { main, navList } = createElements()
    const heading = document.createElement('h2')
    heading.id = 'section-a'
    main.appendChild(heading)

    const now = Date.now()
    sessionStorage.setItem(
      'home:scroll:/',
      JSON.stringify({
        scrollTop: 420,
        navTop: 115,
        scrollTs: now - 1000,
        hashTs: now - 5000,
      }),
    )

    new HomeScrollPersistance(main, navList)

    expect(main.scrollTop).toBe(420)
    expect(navList.scrollTop).toBe(115)
  })

  it('jumps to hash target with scrollMarginTop when hashTs is greater than scrollTs', () => {
    setLocation('/', '', '#ch%201')
    const { main, navList } = createElements()
    const target = document.createElement('section')
    target.id = 'ch 1'
    main.appendChild(target)

    main.scrollTop = 50
    vi.spyOn(main, 'getBoundingClientRect').mockReturnValue({
      top: 100,
      left: 0,
      right: 800,
      bottom: 600,
      width: 800,
      height: 500,
      x: 0,
      y: 100,
      toJSON: () => ({}),
    })
    vi.spyOn(target, 'getBoundingClientRect').mockReturnValue({
      top: 400,
      left: 0,
      right: 800,
      bottom: 450,
      width: 800,
      height: 50,
      x: 0,
      y: 400,
      toJSON: () => ({}),
    })
    vi.spyOn(window, 'getComputedStyle').mockReturnValue({
      scrollMarginTop: '24px',
    } as CSSStyleDeclaration)

    const now = Date.now()
    sessionStorage.setItem(
      'home:scroll:/',
      JSON.stringify({
        scrollTop: 900,
        navTop: 60,
        scrollTs: now - 5000,
        hashTs: now - 100,
      }),
    )

    new HomeScrollPersistance(main, navList)

    // 400 - 100 + 50 - 24 = 326
    expect(main.scrollTop).toBe(326)
    expect(navList.scrollTop).toBe(60)
  })

  it('defaults scrollMargin to 0 when computed scrollMarginTop is non-numeric', () => {
    setLocation('/', '', '#zero-margin')
    const { main, navList } = createElements()
    const target = document.createElement('section')
    target.id = 'zero-margin'
    main.appendChild(target)

    main.scrollTop = 20
    vi.spyOn(main, 'getBoundingClientRect').mockReturnValue({
      top: 50,
      left: 0,
      right: 800,
      bottom: 600,
      width: 800,
      height: 550,
      x: 0,
      y: 50,
      toJSON: () => ({}),
    })
    vi.spyOn(target, 'getBoundingClientRect').mockReturnValue({
      top: 200,
      left: 0,
      right: 800,
      bottom: 240,
      width: 800,
      height: 40,
      x: 0,
      y: 200,
      toJSON: () => ({}),
    })
    vi.spyOn(window, 'getComputedStyle').mockReturnValue({
      scrollMarginTop: 'auto',
    } as CSSStyleDeclaration)

    sessionStorage.setItem(
      'home:scroll:/',
      JSON.stringify({ scrollTop: 0, navTop: 0, scrollTs: 0, hashTs: 1 }),
    )

    new HomeScrollPersistance(main, navList)

    // 200 - 50 + 20 - 0 = 170
    expect(main.scrollTop).toBe(170)
  })

  it('jumps to hash when scrollTs is 0, handling malformed percent-encoding, missing hash, or non-child target', () => {
    const { main, navList } = createElements()
    const outside = document.createElement('div')
    outside.id = 'outside-el'
    document.body.appendChild(outside)

    sessionStorage.setItem(
      'home:scroll:/',
      JSON.stringify({ scrollTop: 300, navTop: 40, scrollTs: 0, hashTs: 0 }),
    )

    // Case 1: malformed URI component falls back to raw slice, target outside main
    setLocation('/', '', '#%E0%A4%A')
    outside.id = '%E0%A4%A'
    main.scrollTop = 12
    new HomeScrollPersistance(main, navList)
    expect(main.scrollTop).toBe(12)

    // Case 2: empty hash does nothing
    setLocation('/', '', '')
    main.scrollTop = 15
    new HomeScrollPersistance(main, navList)
    expect(main.scrollTop).toBe(15)

    // Case 3: missing target element does nothing
    setLocation('/', '', '#does-not-exist')
    main.scrollTop = 18
    new HomeScrollPersistance(main, navList)
    expect(main.scrollTop).toBe(18)
  })

  it('suppresses scroll saves during suppression window and saves via rAF after it expires', () => {
    const { main, navList } = createElements()
    const instance = new HomeScrollPersistance(main, navList)

    main.scrollTop = 120
    navList.scrollTop = 35
    main.dispatchEvent(new Event('scroll'))
    navList.dispatchEvent(new Event('scroll'))
    flushRafs()
    expect(instance.savedState).toBeNull()

    vi.advanceTimersByTime(150)
    main.scrollTop = 250
    navList.scrollTop = 75

    // Duplicate scroll events before rAF fires should coalesce
    main.dispatchEvent(new Event('scroll'))
    main.dispatchEvent(new Event('scroll'))
    navList.dispatchEvent(new Event('scroll'))
    navList.dispatchEvent(new Event('scroll'))

    flushRafs()

    expect(instance.savedState).toEqual({
      scrollTop: 250,
      navTop: 75,
      scrollTs: Date.now(),
      hashTs: 0,
    })
    expect(JSON.parse(sessionStorage.getItem('home:scroll:/')!)).toEqual(instance.savedState)
  })

  it('clears suppression immediately on user intent (wheel, touchstart, keydown) and skips font-ready restore after interaction', async () => {
    const { main, navList } = createElements()
    sessionStorage.setItem(
      'home:scroll:/',
      JSON.stringify({ scrollTop: 500, navTop: 80, scrollTs: 1000, hashTs: 0 }),
    )

    const instance = new HomeScrollPersistance(main, navList)
    main.scrollTop = 10

    window.dispatchEvent(new Event('wheel'))
    expect(instance.userInteracted).toBe(true)
    expect(instance.suppressScrollUntil).toBe(0)

    main.scrollTop = 77
    main.dispatchEvent(new Event('scroll'))
    flushRafs()
    expect(instance.savedState?.scrollTop).toBe(77)

    // Resolving document.fonts.ready after user interaction should not overwrite scrollTop
    main.scrollTop = 77
    fontsReadyResolve()
    await fontsReadyPromise
    await Promise.resolve()
    expect(main.scrollTop).toBe(77)
  })

  it('re-restores on document.fonts.ready when user has not interacted', async () => {
    const { main, navList } = createElements()
    sessionStorage.setItem(
      'home:scroll:/',
      JSON.stringify({ scrollTop: 640, navTop: 95, scrollTs: 1000, hashTs: 0 }),
    )

    new HomeScrollPersistance(main, navList)
    main.scrollTop = 0
    navList.scrollTop = 0

    fontsReadyResolve()
    await fontsReadyPromise
    await Promise.resolve()

    expect(main.scrollTop).toBe(640)
    expect(navList.scrollTop).toBe(95)
  })

  it('handles document.fonts being undefined', () => {
    Object.defineProperty(document, 'fonts', {
      value: undefined,
      configurable: true,
    })
    const { main, navList } = createElements()

    expect(() => new HomeScrollPersistance(main, navList)).not.toThrow()
  })

  it('updates hashTs and suppresses scroll on hashchange, and saves on pagehide', () => {
    const { main, navList } = createElements()
    const instance = new HomeScrollPersistance(main, navList)

    vi.advanceTimersByTime(200)
    const hashTime = Date.now()
    window.dispatchEvent(new HashChangeEvent('hashchange'))

    expect(instance.savedState?.hashTs).toBe(hashTime)
    expect(instance.suppressScrollUntil).toBe(hashTime + 500)

    // Scroll right after hashchange is suppressed
    main.scrollTop = 999
    main.dispatchEvent(new Event('scroll'))
    flushRafs()
    expect(instance.savedState?.scrollTop).toBe(0)

    // pagehide saves current main and nav positions
    main.scrollTop = 310
    navList.scrollTop = 45
    window.dispatchEvent(new Event('pagehide'))

    expect(instance.savedState).toEqual({
      scrollTop: 310,
      navTop: 45,
      scrollTs: 0,
      hashTs: hashTime,
    })
  })
})
