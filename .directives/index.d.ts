// Auto-generated – do not edit

type DirectiveArgs<T> = Parameters<T> extends [any, ...infer Rest] ? Rest : never

import type { default as bindHomeDirective } from '../src/home/bindHome.directive'

/** @see {@link bindHomeDirective} */
export declare function bindHome(...args: DirectiveArgs<typeof bindHomeDirective>): string
