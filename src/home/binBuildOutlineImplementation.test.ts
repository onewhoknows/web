// src/home/binBuildOutlineImplementation.test.ts

import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, it, expect, vi, beforeEach, afterEach, type MockInstance } from 'vitest'

const { mockReadFileSync, mockWriteFileSync } = vi.hoisted(() => ({
  mockReadFileSync: vi.fn(),
  mockWriteFileSync: vi.fn(),
}))

vi.mock('node:fs', () => ({
  default: {
    readFileSync: mockReadFileSync,
    writeFileSync: mockWriteFileSync,
  },
  readFileSync: mockReadFileSync,
  writeFileSync: mockWriteFileSync,
}))

import { binBuildOutlineImplementation } from './binBuildOutlineImplementation.ts'
import type { Chapter } from '@src/home/home.types'

const expectedDir = path.dirname(fileURLToPath(import.meta.url))
const expectedMdPath = path.resolve(expectedDir, 'outline.md')
const expectedJsonPath = path.resolve(expectedDir, 'outline.json')

let exitSpy: MockInstance
let logSpy: MockInstance

beforeEach(() => {
  vi.clearAllMocks()
  mockReadFileSync.mockReturnValue('')
  exitSpy = vi.spyOn(process, 'exit').mockImplementation((code) => {
    throw new Error(`process.exit(${String(code)})`)
  })
  logSpy = vi.spyOn(console, 'log').mockImplementation(() => { })
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('binBuildOutlineImplementation', () => {
  it('parses chapters, nested bullets, duplicate headings, and haystacks, then writes JSON and exits 0', () => {
    const md = [
      '',
      '  - orphan bullet before any chapter',
      '# **Dependently Arisen**',
      '- Root One',
      '  - Child One A',
      '    - Grandchild One A1',
      '  - Child One B',
      '- Root Two',
      '# Dependently Arisen',
      '  - Indented top bullet',
      'not a chapter or bullet',
      '# `Empty Chapter`',
      '',
    ].join('\n')

    mockReadFileSync.mockReturnValue(md)

    expect(() => binBuildOutlineImplementation()).toThrow('process.exit(0)')

    expect(mockReadFileSync).toHaveBeenCalledWith(expectedMdPath, 'utf8')
    expect(mockWriteFileSync).toHaveBeenCalledTimes(1)
    expect(mockWriteFileSync).toHaveBeenCalledWith(
      expectedJsonPath,
      expect.stringMatching(/\n$/),
    )

    const writtenRaw = mockWriteFileSync.mock.calls[0][1] as string
    const chapters = JSON.parse(writtenRaw) as Chapter[]

    expect(chapters).toEqual([
      {
        slug: 'dependently-arisen',
        title: 'Dependently Arisen',
        listItems: [
          {
            text: 'Root One',
            children: [
              {
                text: 'Child One A',
                children: [{ text: 'Grandchild One A1', children: [] }],
              },
              { text: 'Child One B', children: [] },
            ],
          },
          { text: 'Root Two', children: [] },
        ],
        haystack: [
          'dependently arisen',
          'root one',
          'child one a',
          'grandchild one a1',
          'child one b',
          'root two',
        ].join('\n'),
      },
      {
        slug: 'dependently-arisen-2',
        title: 'Dependently Arisen',
        listItems: [{ text: 'Indented top bullet', children: [] }],
        haystack: ['dependently arisen', 'indented top bullet'].join('\n'),
      },
      {
        slug: 'empty-chapter',
        title: 'Empty Chapter',
        listItems: [],
        haystack: 'empty chapter',
      },
    ])

    expect(logSpy).toHaveBeenCalledWith(
      `✅ Outline Built w/ ${chapters.length} chapters @ ${expectedJsonPath}`,
    )
    expect(exitSpy).toHaveBeenCalledWith(0)
  })

  it('falls back to "section" when a heading has no slugifiable characters', () => {
    mockReadFileSync.mockReturnValue('# !!!\n# @@@\n')

    expect(() => binBuildOutlineImplementation()).toThrow('process.exit(0)')

    const chapters = JSON.parse(mockWriteFileSync.mock.calls[0][1] as string) as Chapter[]
    expect(chapters.map((c) => c.slug)).toEqual(['section', 'section-2'])
  })

  it('handles an empty markdown file and writes an empty array', () => {
    mockReadFileSync.mockReturnValue('')

    expect(() => binBuildOutlineImplementation()).toThrow('process.exit(0)')

    expect(mockWriteFileSync).toHaveBeenCalledWith(expectedJsonPath, '[]\n')
    expect(logSpy).toHaveBeenCalledWith(`✅ Outline Built w/ 0 chapters @ ${expectedJsonPath}`)
  })
})
