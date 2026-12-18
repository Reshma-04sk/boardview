import { describe, expect, it } from 'vitest'
import type { Project } from '../data/types'
import { isPublishable } from './projects'

const base: Project = {
  title: 'Sensor logger',
  summary: 'Logs temperature to a CSV file.',
  link: null,
  result: null,
  tags: ['embedded'],
}

describe('isPublishable', () => {
  it('hides a project with neither a link nor a result', () => {
    expect(isPublishable(base)).toBe(false)
  })

  it('shows a project with a link', () => {
    expect(isPublishable({ ...base, link: 'https://github.com/example/logger' })).toBe(true)
  })

  it('shows a project with a result', () => {
    expect(isPublishable({ ...base, result: '99% uptime over 30 days' })).toBe(true)
  })

  it('hides a project that still has an [ADD] placeholder', () => {
    expect(isPublishable({ ...base, link: 'https://x.test', summary: '[ADD] summary' })).toBe(false)
  })
})
