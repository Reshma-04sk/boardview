import { projects } from '../data/loader'
import { isPublishable } from '../lib/projects'

/** 2D project cards. Only projects with a real link or result are shown. */
export function Projects() {
  const visible = projects.filter(isPublishable)

  return (
    <section id="projects" className="section" aria-labelledby="projects-title">
      <h2 id="projects-title">Projects</h2>
      {visible.length === 0 ? (
        <p className="muted">Projects will appear here once they are added.</p>
      ) : (
        <ul className="card-grid">
          {visible.map((project) => (
            <li key={project.title} className="card">
              <h3>{project.title}</h3>
              <p>{project.summary}</p>
              {project.result && <p className="result">{project.result}</p>}
              {project.tags.length > 0 && (
                <ul className="tags" aria-label="Tags">
                  {project.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              )}
              {project.link && (
                <a href={project.link} target="_blank" rel="noreferrer">
                  View project
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
