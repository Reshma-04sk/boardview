import { ImageResponse } from 'next/og'
import { profile } from '@/content/profile'
import { parts } from '@/content/registry'

export const alt =
  'SILICON / Hardware Explorer: an interactive WebGL build log of real ECE hardware'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

/** Share card: the blueprint grid, the wordmark and one line, in the site palette. */
export default function Image() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 72,
        background: '#07090a',
        backgroundImage:
          'linear-gradient(rgba(31,90,64,0.28) 1px, transparent 1px), linear-gradient(90deg, rgba(31,90,64,0.28) 1px, transparent 1px)',
        backgroundSize: '64px 64px',
        color: '#e7e4da',
        fontFamily: 'monospace',
      }}
    >
      <div style={{ display: 'flex', fontSize: 22, letterSpacing: 4, color: '#e0874b' }}>
        {`HARDWARE EXPLORER · 10 CHAPTERS · ${parts.length} PARTS`}
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline' }}>
        <span style={{ fontSize: 168, fontWeight: 800, letterSpacing: -6 }}>SILICON</span>
        <span style={{ fontSize: 168, fontWeight: 800, color: '#e0874b' }}>/</span>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 28 }}>
        <span>Every system starts as a pin.</span>
        <span style={{ color: 'rgba(231,228,218,0.6)' }}>@{profile.handle}</span>
      </div>
    </div>,
    size,
  )
}
