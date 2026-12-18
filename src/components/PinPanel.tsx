import { useEffect, useRef } from 'react'
import type { Pin } from '../data/types'
import { formatVoltageRange } from '../lib/pins'

interface PinPanelProps {
  pin: Pin
  onClose: () => void
}

/** Side panel with a pin's function, voltage range and datasheet link. Closes with Escape. */
export function PinPanel({ pin, onClose }: PinPanelProps) {
  const panelRef = useRef<HTMLElement>(null)

  useEffect(() => {
    panelRef.current?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <aside
      ref={panelRef}
      className="pin-panel"
      role="dialog"
      aria-labelledby="pin-panel-title"
      tabIndex={-1}
    >
      <div className="pin-panel-header">
        <h3 id="pin-panel-title">
          {pin.name}
          {pin.number !== null && <span className="muted"> (pin {pin.number})</span>}
        </h3>
        <button
          type="button"
          className="icon-button"
          aria-label="Close pin details"
          onClick={onClose}
        >
          ×
        </button>
      </div>
      <dl>
        <dt>Function</dt>
        <dd>{pin.function ?? 'Not verified yet'}</dd>
        <dt>Voltage range</dt>
        <dd>{formatVoltageRange(pin)}</dd>
        <dt>Source</dt>
        <dd>
          {pin.source ? (
            <a href={pin.source} target="_blank" rel="noreferrer">
              Manufacturer datasheet
            </a>
          ) : (
            'Not verified yet'
          )}
        </dd>
      </dl>
    </aside>
  )
}
