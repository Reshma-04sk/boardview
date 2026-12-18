import { useEffect, useState } from 'react'
import type { RefObject } from 'react'

/**
 * Returns true once the element should start loading heavy 3D code.
 * - 'visible': when the element is near the viewport (200 px margin).
 * - 'idle': 2.5 s after the window load event, so the page is interactive first.
 */
export function useDeferred(ref: RefObject<Element | null>, mode: 'visible' | 'idle'): boolean {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (ready) return

    if (mode === 'idle') {
      let timer: number | undefined
      const schedule = () => {
        timer = window.setTimeout(() => setReady(true), 2500)
      }
      if (document.readyState === 'complete') schedule()
      else window.addEventListener('load', schedule, { once: true })
      return () => {
        window.removeEventListener('load', schedule)
        if (timer !== undefined) window.clearTimeout(timer)
      }
    }

    const node = ref.current
    if (!node || typeof IntersectionObserver === 'undefined') {
      setReady(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setReady(true)
          observer.disconnect()
        }
      },
      { rootMargin: '200px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [mode, ready, ref])

  return ready
}
