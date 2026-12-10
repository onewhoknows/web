// web/src/home/bindHome.directive.ts

import { query } from '@onewhoknows/dom'

export default (el: HTMLDivElement) => {
  const sidenav = query<HTMLElement>('#sidenav').root(el).one()
  const navToggle = query<HTMLButtonElement>('#nav-toggle').root(el).one()

  if (window.innerWidth > 780) {
    setSidenavVisibility(String(true))
  }

  el.dataset.isVisible = String(true)

  setTimeout(() => {
    el.dataset.supportTransition = String(true)
  }, 20)

  document.addEventListener('click', (event) => {
    const target = event.target as Node | null
    if (!target) return

    if (navToggle.contains(target)) { // IF nav-toggle click THEN toggle sidenav
      const isVisible = el.dataset.isSidenavVisible === 'true'
      setSidenavVisibility(String(!isVisible))
      return
    }

    if (window.innerWidth < 780 && (target as Element).closest('[data-sidenav-anchor]') && el.dataset.isSidenavVisible === 'true') { // IF small screen AND  on sidenav anchor click AND sidenav is visible THEN hide sidenav
      setSidenavVisibility(String(false))
      return
    }

    if (window.innerWidth < 780 && !sidenav.contains(target) && el.dataset.isSidenavVisible === 'true') { // IF small screen AND click outside of sidenav AND sidenav is visible THEN hide sidenav
      setSidenavVisibility(String(false))
      return
    }
  })

  function setSidenavVisibility(isVisible: string) {
    navToggle.setAttribute('aria-expanded', isVisible)
    el.dataset.isSidenavVisible = isVisible
  }
}
