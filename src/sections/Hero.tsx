import { useRef } from 'react'
import { SplitText } from 'gsap/SplitText'
import { gsap, scrollToId } from '../lib/scroll'
import { prefersReducedMotion } from '../lib/motion'
import { useGsap } from '../lib/useGsap'

gsap.registerPlugin(SplitText)

/**
 * Opening shot. The headline is split into lines and characters once the
 * preloader hands off (`ready`), then the whole block drifts up and fades as
 * the user scrolls into the spec section.
 */
export function Hero({ ready }: { ready: boolean }) {
  const root = useRef<HTMLElement>(null)

  useGsap(root, () => {
    if (!ready) return
    if (prefersReducedMotion()) {
      gsap.set('.hero__reveal, .hero__title', { autoAlpha: 1 })
      return
    }
    const split = SplitText.create('.hero__title', {
      type: 'lines,chars',
      mask: 'lines',
      linesClass: 'line',
    })
    gsap.set('.hero__title', { autoAlpha: 1 })
    gsap
      .timeline({ defaults: { ease: 'expo.out' } })
      .from(split.chars, { yPercent: 110, duration: 1.3, stagger: 0.018 })
      .fromTo(
        '.hero__reveal',
        { autoAlpha: 0, y: 24 },
        { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.08 },
        0.35,
      )

    // Scroll away: the copy lifts and fades while the camera pushes in on the lens.
    gsap.to('.hero__inner', {
      yPercent: -18,
      autoAlpha: 0,
      ease: 'none',
      scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom 30%', scrub: true },
    })
    return () => split.revert()
  }, [ready])

  return (
    <section ref={root} id="top" className="section hero" data-beat="0">
      <div className="hero__inner container">
        <p className="eyebrow hero__reveal">Raspberry Pi · Camera Module v2.1</p>
        <h1 className="hero__title display">
          See the world
          <br />
          in eight megapixels.
        </h1>
        <p className="lede hero__reveal">
          A 25 mm board with a Sony IMX219 sensor, a fixed-aperture F2.0 lens and a single ribbon to
          the Raspberry Pi. Scroll to take it apart.
        </p>
        <div className="hero__actions hero__reveal">
          <a
            className="btn btn--primary"
            href="#teardown"
            data-magnetic
            onClick={(e) => {
              e.preventDefault()
              scrollToId('teardown')
            }}
          >
            Take it apart
          </a>
          <a
            className="btn btn--ghost"
            href="#specs"
            data-magnetic
            onClick={(e) => {
              e.preventDefault()
              scrollToId('specs')
            }}
          >
            See the specs
          </a>
        </div>
      </div>
      <dl className="hero__meta container hero__reveal">
        <div>
          <dt>Sensor</dt>
          <dd>Sony IMX219</dd>
        </div>
        <div>
          <dt>Resolution</dt>
          <dd>3280 × 2464</dd>
        </div>
        <div>
          <dt>Aperture</dt>
          <dd>F2.0</dd>
        </div>
      </dl>
      <div className="scroll-cue hero__reveal" aria-hidden="true">
        <span>Scroll</span>
        <i />
      </div>
    </section>
  )
}
