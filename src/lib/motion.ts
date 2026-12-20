/** Motion and device checks shared by the DOM and the WebGL scene. */

export const MOBILE_QUERY = '(max-width: 767px)'
export const REDUCED_QUERY = '(prefers-reduced-motion: reduce)'
/**
 * gsap.matchMedia conditions. Written positively: "X and not Y" is not valid
 * media-query syntax, and an invalid query silently never matches.
 */
export const MOTION_QUERY = '(prefers-reduced-motion: no-preference)'
export const DESKTOP_MOTION_QUERY = '(min-width: 768px) and (prefers-reduced-motion: no-preference)'

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.(REDUCED_QUERY).matches === true
}

export function isMobile(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.(MOBILE_QUERY).matches === true
}

/** True for mouse-like pointers. The custom cursor and magnetic buttons only run there. */
export function hasFinePointer(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(pointer: fine)').matches === true
}
