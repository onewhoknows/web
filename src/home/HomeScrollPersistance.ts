// web/src/home/HomeScrollPersistance.ts


export class HomeScrollPersistance {
  stateKey = ''
  main: HTMLDivElement
  userInteracted = false
  suppressScrollUntil = 0
  navList: HTMLOListElement
  mainRaf: number | null = null
  navRaf: number | null = null
  savedState: HomeScrollState | null = null

  constructor(main: HTMLDivElement, navList: HTMLOListElement) {
    this.main = main
    this.navList = navList
    this.#initScrollRestoration()
  }

  #initScrollRestoration() {
    this.stateKey = `home:scroll:${location.pathname}${location.search}`

    const raw = sessionStorage.getItem(this.stateKey)
    if (raw) {
      try { this.savedState = JSON.parse(raw) as HomeScrollState } catch { /* ignore */ }
    }

    this.suppressScrollUntil = Date.now() + 100
    this.#restore()

    this.main.addEventListener('scroll', this.#onMainScroll, { passive: true })
    this.navList.addEventListener('scroll', this.#onNavScroll, { passive: true })
    window.addEventListener('hashchange', this.#onHashChange)
    window.addEventListener('pagehide', this.#onPagehide)

    const onIntent = () => {
      this.userInteracted = true
      this.suppressScrollUntil = 0
      window.removeEventListener('wheel', onIntent)
      window.removeEventListener('touchstart', onIntent)
      window.removeEventListener('keydown', onIntent)
    }

    window.addEventListener('wheel', onIntent, { passive: true })
    window.addEventListener('touchstart', onIntent, { passive: true })
    window.addEventListener('keydown', onIntent)

    document.fonts?.ready.then(() => {
      if (this.userInteracted) return
      this.suppressScrollUntil = Date.now() + 100
      this.#restore()
    })
  }

  #restore() {
    const s = this.savedState
    if (!s) return

    if (s.hashTs > s.scrollTs) this.#jumpToHash()
    else if (s.scrollTs > 0) this.#setScrollTop(this.main, s.scrollTop)
    else this.#jumpToHash()

    this.#setScrollTop(this.navList, s.navTop)
  }

  #onMainScroll = () => {
    if (Date.now() < this.suppressScrollUntil) return
    if (this.mainRaf !== null) return
    this.mainRaf = requestAnimationFrame(() => {
      this.mainRaf = null
      this.#save({ scrollTop: this.main.scrollTop, scrollTs: Date.now() })
    })
  }

  #onNavScroll = () => {
    if (Date.now() < this.suppressScrollUntil) return
    if (this.navRaf !== null) return
    this.navRaf = requestAnimationFrame(() => {
      this.navRaf = null
      this.#save({ navTop: this.navList.scrollTop })
    })
  }

  #onHashChange = () => {
    this.#save({ hashTs: Date.now() })
    this.suppressScrollUntil = Date.now() + 500
  }

  #onPagehide = () => {
    this.#save({ scrollTop: this.main.scrollTop, navTop: this.navList.scrollTop })
  }

  #save(partial: Partial<HomeScrollState>) {
    const base: HomeScrollState = this.savedState ?? { scrollTop: 0, navTop: 0, scrollTs: 0, hashTs: 0 }
    this.savedState = { ...base, ...partial }
    sessionStorage.setItem(this.stateKey, JSON.stringify(this.savedState))
  }

  #setScrollTop(el: HTMLElement, top: number) {
    const prev = el.style.scrollBehavior
    el.style.scrollBehavior = 'auto'
    el.scrollTop = top
    void el.offsetHeight
    el.style.scrollBehavior = prev
  }

  #targetScrollTop(el: HTMLElement) {
    const mainRect = this.main.getBoundingClientRect()
    const elRect = el.getBoundingClientRect()
    const scrollMargin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0
    return elRect.top - mainRect.top + this.main.scrollTop - scrollMargin
  }

  #jumpToHash() {
    if (!location.hash) return
    let id: string
    try { id = decodeURIComponent(location.hash.slice(1)) }
    catch { id = location.hash.slice(1) }
    const target = document.getElementById(id)
    if (!target || !this.main.contains(target)) return
    this.#setScrollTop(this.main, this.#targetScrollTop(target))
  }
}


type HomeScrollState = {
  scrollTop: number
  navTop: number
  scrollTs: number   // Date.now() of last USER scroll on #main
  hashTs: number     // Date.now() of last hashchange
}
