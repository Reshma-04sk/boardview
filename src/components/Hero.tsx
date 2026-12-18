import { components } from '../data/loader'
import { site } from '../data/site'
import { LazyModelViewer } from './LazyModelViewer'

export function Hero() {
  const board = components.find((c) => c.id === 'esp32-devkit') ?? components[0]

  return (
    <section id="hero" className="hero">
      <div className="hero-text">
        <p className="eyebrow">{site.title}</p>
        <h1>{site.name}</h1>
        <p>{site.intro}</p>
        <a className="button" href="#explorer">
          Explore the components
        </a>
      </div>
      {board && (
        <div className="hero-board">
          <LazyModelViewer
            defer="idle"
            label={`Slowly rotating 3D model of ${board.name}`}
            component={board}
            exploded={false}
            showLabels={false}
            interactive={false}
            autoRotate
            selectedPin={null}
          />
        </div>
      )}
    </section>
  )
}
