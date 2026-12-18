import type { Project } from '../data/types'

/**
 * A project is shown only when it has a real link or a result,
 * and none of its text is still an [ADD] placeholder.
 */
export function isPublishable(project: Project): boolean {
  const text = JSON.stringify(project)
  if (text.includes('[ADD]')) return false
  return Boolean(project.link || project.result)
}
