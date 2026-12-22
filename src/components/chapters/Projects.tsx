import Link from 'next/link'
import type { Chapter } from '@/content/chapters'
import { PROJECTS } from '@/content/projects'
import type { Project } from '@/content/projects'
import { getPart } from '@/content/registry'
import { TiltCard } from '../ui/TiltCard'
import { ChapterHead } from './ChapterHead'

/** Bento spans, desktop: wide + narrow, then narrow + wide. */
const SPANS = ['md:col-span-7', 'md:col-span-5', 'md:col-span-5', 'md:col-span-7']

/** Diagram labels: short enough to fit a node box. */
const SHORT: Record<string, string> = {
  pir: 'PIR',
  dht22: 'DHT22',
  esp32: 'ESP32',
  'relay-module': 'Relay',
  'oled-128x64': 'OLED',
  ldr: 'LDR',
  'arduino-nano': 'Nano',
  'arduino-uno': 'Uno',
  'lora-sx1278': 'LoRa',
  'hc-sr04': 'HC-SR04',
  'hc-05': 'HC-05',
  'dc-motor': 'DC motor',
  'servo-sg90': 'SG90',
  rc522: 'RC522',
  'pi-cam': 'Pi Camera',
  'pi-zero': 'Pi Zero',
}
const short = (id: string) => SHORT[id] ?? getPart(id)?.name ?? id

/**
 * A block diagram drawn from the registry ids: senses → brain → acts. The
 * copper dashes run in the direction the signal travels.
 */
function Diagram({ p }: { p: Project }) {
  const rows = Math.max(p.inputs.length, p.outputs.length)
  const h = rows * 26 + 8
  const y = (i: number, n: number) => 4 + (h - 8) * ((i + 0.5) / n)
  return (
    <svg
      viewBox={`0 0 300 ${h}`}
      className="block w-full max-w-[26rem]"
      role="img"
      aria-label={`${p.inputs.map(short).join(', ')} into ${short(p.brain)}, out to ${p.outputs.map(short).join(', ')}`}
    >
      {p.inputs.map((id, i) => (
        <g key={id}>
          <path
            d={`M88 ${y(i, p.inputs.length)} C110 ${y(i, p.inputs.length)} 104 ${h / 2} 122 ${h / 2}`}
            className="flow"
          />
          <rect x={2} y={y(i, p.inputs.length) - 9} width={86} height={18} className="node" />
          <text x={45} y={y(i, p.inputs.length) + 3.5} textAnchor="middle" className="node-label">
            {short(id)}
          </text>
        </g>
      ))}
      {p.outputs.map((id, i) => (
        <g key={id}>
          <path
            d={`M178 ${h / 2} C196 ${h / 2} 190 ${y(i, p.outputs.length)} 212 ${y(i, p.outputs.length)}`}
            className="flow"
          />
          <rect x={212} y={y(i, p.outputs.length) - 9} width={86} height={18} className="node" />
          <text x={255} y={y(i, p.outputs.length) + 3.5} textAnchor="middle" className="node-label">
            {short(id)}
          </text>
        </g>
      ))}
      <rect x={122} y={h / 2 - 13} width={56} height={26} className="node brain" />
      <text x={150} y={h / 2 + 3.5} textAnchor="middle" className="node-label brain-label">
        {short(p.brain)}
      </text>
    </svg>
  )
}

/**
 * Chapter 09: Projects. Four systems assembled only from parts on this site,
 * as build sheets in an asymmetric bento. Every part chip opens its inspect page.
 * Below, the 3D camera descends on the dark build that powers on in chapter 10.
 */
export function Projects({ chapter }: { chapter: Chapter }) {
  return (
    <section
      id={chapter.id}
      data-beat={chapter.beat}
      aria-labelledby={`${chapter.id}-title`}
      className="relative min-h-svh py-[18vh]"
    >
      <div className="grid-12 gap-y-3">
        <ChapterHead chapter={chapter} className="col-span-12 mb-8 md:col-span-6" />
        {PROJECTS.map((p, i) => {
          const parts = [...new Set([...p.inputs, p.brain, ...p.outputs])]
          return (
            <TiltCard key={p.id} className={`col-span-12 ${SPANS[i]}`}>
              <article className="flex h-full flex-col border border-bone-faint bg-void/80 p-5 backdrop-blur-sm md:p-6">
                <div className="label flex justify-between text-bone-dim">
                  <span>
                    <span className="text-copper">{String(i + 1).padStart(2, '0')}</span> · Build
                    sheet
                  </span>
                  <span>{p.link}</span>
                </div>
                <h3 className="display mt-5 text-[clamp(1.5rem,2.6vw,2rem)] leading-none">
                  {p.title}
                </h3>
                <p className="mt-3 max-w-[42ch] text-small leading-relaxed text-bone-dim">
                  {p.line}
                </p>
                <div className="project-diagram mt-6 border-y border-bone-faint py-4">
                  <Diagram p={p} />
                </div>
                <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Parts">
                  {parts.map((id) => (
                    <li key={id}>
                      <Link
                        href={`/explore/${id}`}
                        className="label inline-block border border-bone-faint px-2 py-1 text-bone-dim transition-colors duration-150 hover:border-copper hover:text-copper"
                      >
                        {getPart(id)?.name ?? id}
                      </Link>
                    </li>
                  ))}
                </ul>
                <p className="label mt-auto pt-5 text-bone-dim">
                  Repo{' '}
                  {p.repo.startsWith('[') ? (
                    <span className="text-bone-dim/70">{p.repo}</span>
                  ) : (
                    <a href={p.repo} className="text-bone hover:text-copper">
                      {p.repo} ↗
                    </a>
                  )}
                </p>
              </article>
            </TiltCard>
          )
        })}
      </div>
    </section>
  )
}
