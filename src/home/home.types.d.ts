// web/src/home/home.types.d.ts

/**
 * - A top-level `# heading` and everything under it
 * - Produced at build time from outline.md into outline.json
 */
export type Chapter = {
  /** url-safe id, de-duped per chapter (e.g. "dependently-arisen-2") */
  slug: string
  /** original heading text as written in the markdown */
  title: string
  /**
   * - top-level outline items for this chapter
   * - nested structure lives under each item's `children`
   */
  listItems: ChapterListItem[]
  /**
   * - lowercase title + all bullet text, newline-joined
   * - precomputed at build time so search doesn't rebuild it per render
   */
  haystack: string
}


/** One bullet in a chapter's outline */
export type ChapterListItem = {
  /** the bullet's label as written in the markdown */
  text: string
  /**
   * - nested sub-bullets, in source order
   * - empty array when the item has no children
   */
  children: ChapterListItem[]
}



/**
 * - Built by HomeSearch on mount
 * - Pairs build-time Chapter data with live DOM references
 */
export type ChapterSearchIndex = {
  /** `Chapter.slug`; identifies the chapter this entry belongs to */
  slug: string
  /** `.chapter` DOM element, visibility toggled and highlighted */
  section: HTMLElement
  /** matching `<li>` in the sidenav, visibility toggled w/ the chapter */
  sidenavLi: HTMLLIElement
  /** `Chapter.haystack` for fast match checks */
  haystack: string
  /**
   * - elements whose direct text nodes get wrapped in `<mark>`
   * - the chapter's `<h2>` plus every `<li>` inside the section
   */
  textEls: Element[]
}
