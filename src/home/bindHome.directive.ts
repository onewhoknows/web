// web/src/home/bindHome.directive.ts

import { query } from "@onewhoknows/dom"

export default (el: HTMLDivElement) => {
  const navToggle = query('#nav-toggle').root(el).one()

  if (window.innerWidth > 780) {
    setSidenavVisibility(String(true))
  }

  el.dataset.isVisible = String(true)

  setTimeout(() => {
    el.dataset.supportTransition = String(true)
  }, 20)

  navToggle.addEventListener('click', () => {
    const isSidenavVisible = el.dataset.isSidenavVisible === 'true'
    setSidenavVisibility(String(!isSidenavVisible))
  })

  function setSidenavVisibility(isVisible: string) {
    navToggle.setAttribute('aria-expanded', isVisible)
    el.dataset.isSidenavVisible = isVisible
  }
}
