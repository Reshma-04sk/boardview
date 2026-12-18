import { site } from '../data/site'

export function Contact() {
  return (
    <section id="contact" className="section" aria-labelledby="contact-title">
      <h2 id="contact-title">Contact</h2>
      <p>
        Email: <a href={`mailto:${site.email}`}>{site.email}</a>
      </p>
    </section>
  )
}
