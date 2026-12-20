import { useLayoutEffect } from 'react'
import type { DependencyList, RefObject } from 'react'
import { gsap } from './scroll'

/**
 * Run GSAP code scoped to one element. Every tween and ScrollTrigger made
 * inside `setup` is collected by `gsap.context` and reverted on unmount, so
 * React StrictMode's double mount never leaves stray triggers behind.
 */
export function useGsap(
  scope: RefObject<HTMLElement | null>,
  setup: (self: gsap.Context) => void | (() => void),
  deps: DependencyList = [],
) {
  useLayoutEffect(() => {
    if (!scope.current) return
    const ctx = gsap.context(setup, scope.current)
    return () => ctx.revert()
    // `setup` is intentionally excluded: callers list what should re-run it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
