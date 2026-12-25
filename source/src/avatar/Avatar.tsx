import { useEffect, useRef } from 'react'
import character from './character.webp?inline'
import portrait from './portrait.webp?inline'
import { makeRenderer } from './render'

const pictures = [character, portrait]
export function Avatar({ look, paused }: { look: number; paused: boolean }) {
  const photo = useRef<HTMLImageElement>(null)
  const surface = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const src = photo.current!,
      canvas = surface.current!
    let active = true,
      visible = false,
      frame = 0,
      last = 0,
      eventTime = 0,
      px = 0,
      py = 0
    let renderer: ReturnType<typeof makeRenderer> | undefined
    let x = 0,
      y = 0,
      vx = 0,
      vy = 0,
      tx = 0,
      ty = 0
    const aim = (e: PointerEvent) => {
      eventTime = performance.now()
      px = e.clientX
      py = e.clientY
    }
    const reset = () => {
      eventTime = 0
    }
    const animate = (now: number) => {
      if (!visible || !active || !renderer) return
      frame = requestAnimationFrame(animate)
      const software = canvas.dataset.renderer === 'software'
      const tracking = eventTime && now - eventTime < 3000
      if (now - last < (software ? (tracking ? 37 : 60) : 20)) return
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const t = now / 1000,
        stage = canvas.closest<HTMLElement>('.sequence')!
      const shift = parseFloat(stage.style.getPropertyValue('--shift')) || 0
      if (tracking) {
        const r = canvas.getBoundingClientRect()
        tx = Math.tanh((px - r.left - r.width / 2) / (r.width * 0.49))
        ty = Math.tanh((py - r.top - r.height * (look ? 0.208 : 0.242)) / (r.width * 0.55))
      } else {
        tx = Math.sin(t * 0.72) * 0.105 + shift * 0.86
        ty = Math.cos(t * 0.94) * 0.1
      }
      // Damped rotational springs, integrated at small, stable time steps.
      for (let k = 0; k < 3; k++) {
        vx += (((tx - x) * 112 - vx * 18) * dt) / 3
        vy += (((ty - y) * 112 - vy * 18) * dt) / 3
        x += (vx * dt) / 3
        y += (vy * dt) / 3
      }
      renderer.draw(x, y, Math.sin(t * 1.95))
    }
    const sync = () => {
      cancelAnimationFrame(frame)
      if (visible && renderer) frame = requestAnimationFrame(animate)
    }
    const obs = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    if (!paused)
      src
        .decode()
        .then(() => {
          if (!active) return
          renderer = makeRenderer(canvas, src, look)
          renderer.draw(0, 0, 0)
          canvas.classList.add('ready')
          obs.observe(canvas)
          window.addEventListener('pointermove', aim, { passive: true })
          window.addEventListener('pointerdown', aim, { passive: true })
          document.addEventListener('pointerleave', reset)
        })
        .catch(() => {
          canvas.classList.remove('ready')
        })
    return () => {
      active = false
      obs.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', aim)
      window.removeEventListener('pointerdown', aim)
      document.removeEventListener('pointerleave', reset)
      canvas.classList.remove('ready')
      renderer?.dispose()
    }
  }, [look, paused])
  return (
    <div className={'bust look-' + look} key={look}>
      <canvas ref={surface} aria-hidden="true" />
      <img
        ref={photo}
        src={pictures[look]}
        alt="Kanishkar’s animated portrait with swept black hair, a short beard and a dark hoodie"
      />
    </div>
  )
}
