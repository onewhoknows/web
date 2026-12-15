/// <reference types="node" />

// web/src/lib/run-directives.test.ts

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

const { mockDirectives, mockRunDirectivesOnPageLoad } = vi.hoisted(() => ({
  mockDirectives: {
    sampleDirective: vi.fn(),
  },
  mockRunDirectivesOnPageLoad: vi.fn().mockResolvedValue(undefined),
}))

vi.mock('@onewhoknows/directives/compiled', () => ({
  directives: mockDirectives,
}))

vi.mock('@onewhoknows/directives', () => ({
  runDirectivesOnPageLoad: mockRunDirectivesOnPageLoad,
}))

describe('run-directives', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('calls runDirectivesOnPageLoad with compiled directives on import', async () => {
    await import('./run-directives.ts')

    expect(mockRunDirectivesOnPageLoad).toHaveBeenCalledTimes(1)
    expect(mockRunDirectivesOnPageLoad).toHaveBeenCalledWith(mockDirectives)
  })
})