import { useCallback, useState } from 'react'
import { components } from '../data/loader'
import type { ComponentData, Pin } from '../data/types'
import { LazyModelViewer } from './LazyModelViewer'
import { PinPanel } from './PinPanel'

export function ComponentExplorer() {
  const [activeId, setActiveId] = useState(components[0]?.id ?? '')
  const [exploded, setExploded] = useState(false)
  const [showLabels, setShowLabels] = useState(false)
  const [selectedPin, setSelectedPin] = useState<Pin | null>(null)

  const component: ComponentData | undefined = components.find((c) => c.id === activeId)

  const chooseComponent = (id: string) => {
    setActiveId(id)
    setSelectedPin(null)
  }

  const closePanel = useCallback(() => setSelectedPin(null), [])

  if (!component) {
    return (
      <section id="explorer" className="section">
        <h2>Component Explorer</h2>
        <p>No components are available yet.</p>
      </section>
    )
  }

  return (
    <section id="explorer" className="section" aria-labelledby="explorer-title">
      <h2 id="explorer-title">Component Explorer</h2>
      <p className="section-intro">
        Rotate and zoom the board, show pin labels, or explode it into parts. Select a pin to see
        its function and voltage range.
      </p>

      <div className="explorer-picker" role="group" aria-label="Choose a component">
        {components.map((c) => (
          <button
            key={c.id}
            type="button"
            className="chip"
            aria-pressed={c.id === component.id}
            onClick={() => chooseComponent(c.id)}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className="explorer-toolbar" role="toolbar" aria-label="Viewer controls">
        <button type="button" aria-pressed={showLabels} onClick={() => setShowLabels((v) => !v)}>
          {showLabels ? 'Hide labels' : 'Show labels'}
        </button>
        <button type="button" aria-pressed={exploded} onClick={() => setExploded((v) => !v)}>
          {exploded ? 'Assemble' : 'Explode view'}
        </button>
      </div>

      <div className="explorer-body">
        <LazyModelViewer
          key={component.id}
          defer="visible"
          label={`3D model of ${component.name}. Drag to rotate, scroll to zoom.`}
          component={component}
          exploded={exploded}
          showLabels={showLabels}
          interactive
          selectedPin={selectedPin}
          onSelectPin={setSelectedPin}
        />

        <div className="explorer-info">
          <h3>{component.name}</h3>
          <p>{component.summary}</p>
          {component.placeholder && (
            <p className="note">
              Placeholder model. Built for this site, not a manufacturer model.
            </p>
          )}
          <h4>Pins</h4>
          {component.pins.length === 0 ? (
            <p className="muted">No pin data verified yet.</p>
          ) : (
            <ul className="pin-list">
              {component.pins.map((pin) => (
                <li key={`${pin.number ?? 'na'}-${pin.name}`}>
                  <button
                    type="button"
                    className="pin-button"
                    aria-pressed={selectedPin?.name === pin.name}
                    onClick={() => setSelectedPin(pin)}
                  >
                    {pin.name}
                    {pin.number !== null && <span className="muted"> #{pin.number}</span>}
                  </button>
                </li>
              ))}
            </ul>
          )}
          {component.sourceUrl && (
            <p>
              <a href={component.sourceUrl} target="_blank" rel="noreferrer">
                Datasheet
              </a>
            </p>
          )}
        </div>
      </div>

      {selectedPin && <PinPanel pin={selectedPin} onClose={closePanel} />}
    </section>
  )
}
