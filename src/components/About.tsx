import { site } from '../data/site'

export function About() {
  return (
    <section id="about" className="section" aria-labelledby="about-title">
      <h2 id="about-title">About</h2>
      <p>
        {site.name} is an {site.title.toLowerCase()}.
      </p>
      <p>{site.intro}</p>
    </section>
  )
}
