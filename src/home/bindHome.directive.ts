// web/src/home/bindHome.directive.ts

import { query } from '@onewhoknows/dom'

export default (el: HTMLDivElement) => {
  new BindHomeDirective(el)
}


class BindHomeDirective {
  main: HTMLElement
  cover: HTMLElement
  home: HTMLDivElement
  sidenav: HTMLElement
  navToggle: HTMLElement

  constructor(el: HTMLDivElement) {
    this.home = el
    this.main = query<HTMLElement>('#main').root(el).one()
    this.cover = query<HTMLElement>('#cover').root(el).one()
    this.sidenav = query<HTMLElement>('#sidenav').root(el).one()
    this.navToggle = query<HTMLButtonElement>('#nav-toggle').root(el).one()

    this.#initSidenavVisibilityOnMobile()
    this.#initHomeDatasets()
    this.#bindDocumentClickListener()
    this.#bindIntersectionObserver()
  }


  #initSidenavVisibilityOnMobile() {
    if (window.innerWidth > 780) {
      this.#setSidenavVisibility(String(true))
    }
  }


  #initHomeDatasets() {
    this.home.dataset.isVisible = String(true)

    setTimeout(() => {
      this.home.dataset.supportTransition = String(true)
    }, 20)
  }


  #setSidenavVisibility(isVisible: string) {
    this.navToggle.setAttribute('aria-expanded', isVisible)
    this.home.dataset.isSidenavVisible = isVisible
  }


  #bindDocumentClickListener() {
    document.addEventListener('click', (event) => {
      const target = event.target as Node | null
      if (!target) return

      if (this.navToggle.contains(target)) { // IF nav-toggle click THEN toggle sidenav
        const isVisible = this.home.dataset.isSidenavVisible === 'true'
        this.#setSidenavVisibility(String(!isVisible))
        return
      }

      if (window.innerWidth < 780 && (target as Element).closest('[data-sidenav-anchor]') && this.home.dataset.isSidenavVisible === 'true') { // IF small screen AND  on sidenav anchor click AND sidenav is visible THEN hide sidenav
        this.#setSidenavVisibility(String(false))
        return
      }

      if (window.innerWidth < 780 && !this.sidenav.contains(target) && this.home.dataset.isSidenavVisible === 'true') { // IF small screen AND click outside of sidenav AND sidenav is visible THEN hide sidenav
        this.#setSidenavVisibility(String(false))
        return
      }
    })
  }


  #bindIntersectionObserver() {
    new IntersectionObserver(([entry]) => {
      this.home.dataset.isCoverPast = entry.isIntersecting ? 'false' : 'true'
    }, { root: this.main, threshold: 0 }).observe(this.cover)
  }
}
