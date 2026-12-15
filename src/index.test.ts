/// <reference types="node" />

// web/src/index.test.ts

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

const { mockRenderer, getCallOrder } = vi.hoisted(() => {
  const order: string[] = []
  return {
    getCallOrder: () => order,
    mockRenderer: vi.fn(async (c, next) => {
      order.push('renderer')
      c.setRenderer((content: string) => c.html(`<html><body>${content}</body></html>`))
      await next()
    }),
  }
})

vi.mock('@src/renderer', () => ({
  renderer: mockRenderer,
}))

vi.mock('@src/home/home.route', async () => {
  const { Hono } = await import('hono')
  return {
    default: new Hono().get('/', (c) => {
      getCallOrder().push('home')
      return c.render('Home Page')
    }),
  }
})

describe('index', () => {
  beforeEach(() => {
    getCallOrder().length = 0
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('registers renderer middleware before routing / to home and handles requests', async () => {
    const { default: app } = await import('./index.ts')

    const res = await app.request('/')

    expect(res.status).toBe(200)
    expect(await res.text()).toBe('<html><body>Home Page</body></html>')
    expect(mockRenderer).toHaveBeenCalledTimes(1)
    expect(getCallOrder()).toEqual(['renderer', 'home'])
  })

  it('returns 404 for unregistered routes while still running renderer middleware', async () => {
    const { default: app } = await import('./index.ts')

    const res = await app.request('/non-existent')

    expect(res.status).toBe(404)
    expect(mockRenderer).toHaveBeenCalledTimes(1)
  })
})
