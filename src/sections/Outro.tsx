import { useRef } from 'react'
import { DOCS_URL, credits } from '../data/content'
import { gsap, scrollToId } from '../lib/scroll'
import { useGsap } from '../lib/useGsap'

/** Final shot: the board turns to face the viewer, and the page closes with credits. */
export function Outro() {
  const root = useRef<HTMLElement>(null)

  useGsap(root, () => {
    gsap.from('.outro__title .word', {
      yPercent: 110,
      stagger: 0.06,
      duration: 1.2,
      ease: 'expo.out',
      scrollTrigger: { trigger: root.current, start: 'top 60%' },
    })
  })

  const title = 'Small enough to disappear. Sharp enough to notice.'

  return (
    <section ref={root} id="outro" className="section outro" data-beat="6">
      <div className="container outro__inner">
        <h2 className="outro__title display">
          {title.split(' ').map((w, i) => (
            <span className="word-mask" key={i}>
              <span className="word">{w}&nbsp;</span>
            </span>
          ))}
        </h2>
        <div className="outro__actions">
          <a
            className="btn btn--primary"
            href={DOCS_URL}
            target="_blank"
            rel="noreferrer"
            data-magnetic
          >
            Read the camera docs
          </a>
          <a
            className="btn btn--ghost"
            href="#top"
            data-magnetic
            onClick={(e) => {
              e.preventDefault()
              scrollToId('top')
            }}
          >
            Back to top
          </a>
        </div>
      </div>
      <footer className="footer container">
        <p>
          3D model: “{credits.model}” by {credits.author} on {credits.host}, licensed under{' '}
          <a href={credits.licenseUrl} target="_blank" rel="noreferrer">
            {credits.license}
          </a>
          . Compressed and re-lit for the web.
        </p>
        <p>
          Specifications from the{' '}
          <a href={DOCS_URL} target="_blank" rel="noreferrer">
            Raspberry Pi camera documentation
          </a>
          . Not affiliated with Raspberry Pi Ltd.
        </p>
      </footer>
    </section>
  )
}
