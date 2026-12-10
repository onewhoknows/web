// web/src/home/bindHome.directive.ts

import type { Chapter } from '@src/home/home.types'
import { HomeDirective } from '@src/home/HomeDirective'


export default (el: HTMLDivElement, chapters: Chapter[]) => {
  new HomeDirective(el, chapters)
}
