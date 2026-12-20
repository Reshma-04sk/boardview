'use client'

import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '@/lib/motion'

/**
 * A scrolling sparkline on a 2D canvas. `sample()` is called about 20 times a
 * second while the element is on screen and its value pushed onto the trace.
 * Time-based, so the trace moves linearly: the one place the brief allows it.
 */
export function Sparkline({
  sample,
  min,
  max,
  color = '#3f9e72',
  className = '',
  points = 80,
}: {
  sample: () => number
  min: number
  max: number
  color?: string
  className?: string
  points?: number
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const sampler = useRef(sample)
  useEffect(() => {
    sampler.current = sample
  }, [sample])

  useEffect(() => {
    const c = canvas.current
    if (!c) return
    const ctx = c.getContext('2d')!
    const data: number[] = []
    let visible = false
    let timer = 0
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(c)

    const draw = () => {
      const { width, height } = c.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio, 2)
      if (c.width !== Math.round(width * dpr)) {
        c.width = Math.round(width * dpr)
        c.height = Math.round(height * dpr)
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)
      ctx.strokeStyle = 'rgba(31, 90, 64, 0.5)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(0, height / 2)
      ctx.lineTo(width, height / 2)
      ctx.stroke()
      ctx.strokeStyle = color
      ctx.lineWidth = 1.5
      ctx.beginPath()
      data.forEach((v, i) => {
        const x = (i / (points - 1)) * width
        const y = height - ((v - min) / (max - min)) * height
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      })
      ctx.stroke()
    }

    const step = () => {
      if (visible) {
        data.push(sampler.current())
        if (data.length > points) data.shift()
        draw()
      }
    }
    // Pre-fill so the trace is never empty, then sample at 20 Hz (or once, when motion is reduced).
    for (let i = 0; i < points; i++) data.push(sampler.current())
    draw()
    if (!prefersReducedMotion()) timer = window.setInterval(step, 50)
    return () => {
      window.clearInterval(timer)
      io.disconnect()
    }
  }, [min, max, color, points])

  return <canvas ref={canvas} className={className} aria-hidden="true" />
}
