// web/src/home/HomeDirective.ts

import { query } from '@onewhoknows/dom'
import { HomeSearch } from '@src/home/HomeSearch'
import type { Chapter } from '@src/home/home.types'
import { HomeScrollPersistance } from '@src/home/HomeScrollPersistance'


export class HomeDirective {
  cover: HTMLElement
  search: HomeSearch
  home: HTMLDivElement
  main: HTMLDivElement
  sidenav: HTMLElement
  searchIcon: SVGSVGElement
  navList: HTMLOListElement
  navToggle: HTMLButtonElement
  searchInput: HTMLInputElement
  searchToggle: HTMLButtonElement
  searchInputHide: HTMLButtonElement


  constructor(el: HTMLDivElement, chapters: Chapter[]) {
    this.home = el
    this.main = query<HTMLDivElement>('#main').root(el).one()
    this.cover = query<HTMLElement>('#cover').root(el).one()
    this.sidenav = query<HTMLElement>('#sidenav').root(el).one()
    this.navList = query<HTMLOListElement>('#sidenav ol').root(el).one()
    this.navToggle = query<HTMLButtonElement>('#nav-toggle').root(el).one()
    this.searchInput = query<HTMLInputElement>('#search-input').root(el).one()
    this.searchIcon = query<SVGSVGElement>('#search-toggle svg').root(el).one()
    this.searchToggle = query<HTMLButtonElement>('#search-toggle').root(el).one()
    this.searchInputHide = query<HTMLButtonElement>('#search-input-hide').root(el).one()

    this.#initSidenavVisibilityOnMobile()
    this.#initHomeDatasets()
    this.#bindDocumentClickListener()
    this.#bindIntersectionObserver()

    new HomeScrollPersistance(this.main, this.navList)
    this.search = new HomeSearch(chapters, this.home, this.searchInput, this.main, this.navList, this.cover)
  }

  #initSidenavVisibilityOnMobile() {
    if (window.innerWidth > 780) this.#setSidenavVisibility(String(true))
  }

  #initHomeDatasets() {
    this.home.dataset.isVisible = String(true)
    setTimeout(() => { this.home.dataset.supportTransition = String(true) }, 20)
  }

  #setSidenavVisibility(isVisible: string) {
    this.navToggle.setAttribute('aria-expanded', isVisible)
    this.home.dataset.isSidenavVisible = isVisible
  }

  #setSearchVisibility(isVisible: string) {
    this.searchInput.dataset.isVisible = isVisible
    this.searchToggle.dataset.isInputVisible = isVisible
    this.searchInputHide.dataset.isInputVisible = isVisible

    if (isVisible === 'true') {
      this.searchInput.focus()
    } else if (this.searchInput.value) {
      // Hiding search always clears the active filter.
      this.searchInput.value = ''
      this.search.applySearch('')
    }
  }

  #bindDocumentClickListener() {
    document.addEventListener('click', (event) => {
      const target = event.target as Node | null
      if (!target) return

      if (this.searchToggle.contains(target)) {
        this.#setSearchVisibility(String(!Boolean(this.searchInput.dataset.isVisible === 'true')))
        return
      }

      if (this.searchInputHide.contains(target)) {
        this.#setSearchVisibility(String(false))
        return
      }

      if (this.navToggle.contains(target)) {
        const isVisible = this.home.dataset.isSidenavVisible === 'true'
        this.#setSidenavVisibility(String(!isVisible))
        return
      }

      if ((target as Element).closest('[data-scroll-to-top]')) {
        // smooth scroll to top
        this.main.scrollTo({ top: 0, behavior: "smooth" })

        // hide sidenav
        if (window.innerWidth < 780) this.#setSidenavVisibility(String(false))

        // remove any hash in the url
        const url = new URL(window.location.href)
        url.hash = ''
        history.replaceState(null, '', url.toString())
        return
      }

      if (window.innerWidth < 780 && (target as Element).closest('[data-sidenav-anchor]') && this.home.dataset.isSidenavVisible === 'true') {
        this.#setSidenavVisibility(String(false))
        return
      }

      if (window.innerWidth < 780 && !this.sidenav.contains(target) && this.home.dataset.isSidenavVisible === 'true') {
        this.#setSidenavVisibility(String(false))
        return
      }
    })
  }

  #bindIntersectionObserver() {
    new IntersectionObserver(([entry]) => {
      this.home.dataset.isCoverPast = String(!entry.isIntersecting)
    }, { root: this.main, threshold: 0 }).observe(this.cover)
  }
}
