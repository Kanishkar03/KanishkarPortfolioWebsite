import { useState, useEffect, useRef, type PointerEvent } from 'react'
import {
  FiArrowLeft,
  FiArrowRight,
  FiArrowUpRight,
  FiX,
  FiMonitor,
  FiSmartphone,
  FiWatch,
} from 'react-icons/fi'
import { projects } from '../data/projects'
import markup from './Viewer.html?raw'
type Project = (typeof projects)[number]

declare global {
  interface Window {
    startStudio: (root: HTMLElement, motion: boolean, icon: (name: string) => string) => () => void
  }
}
let loading: Promise<void> | undefined
function loadStudio() {
  if (!loading)
    loading = new Promise<void>((resolve, reject) => {
      const script = document.createElement('script')
      script.src = './viewer/studio.js'
      script.onload = () => resolve()
      script.onerror = () => {
        loading = undefined
        reject()
      }
      document.head.append(script)
    })
  return loading
}
function Studio({ paused }: { paused: boolean }) {
  const container = useRef<HTMLDivElement>(null)
  const [error, fail] = useState(false)
  useEffect(() => {
    let disposed = false,
      stop: (() => void) | undefined
    loadStudio()
      .then(() => {
        if (disposed) return
        stop = window.startStudio(
          container.current!,
          !paused,
          (name) => '<svg class="ic" aria-hidden="true"><use href="#i-' + name + '"/></svg>',
        )
      })
      .catch(() => {
        if (!disposed) fail(true)
      })
    return () => {
      disposed = true
      stop?.()
    }
  }, [paused])
  return error ? (
    <p>
      The viewer couldn’t start. Check that the viewer folder is beside index.html and reopen the
      project.
    </p>
  ) : (
    <div ref={container} dangerouslySetInnerHTML={{ __html: markup }} />
  )
}
function Sample({ id, paused }: { id: Project['id']; paused: boolean }) {
  const [step, go] = useState(0)
  if (id === 'skyline')
    return (
      <div className="sample skyline-preview">
        <img src="./images/skyline-intercept.png" alt="Skyline Intercept game menu" />
        <div className="skyline-stats">
          <span><strong>12</strong>Missions</span>
          <span><strong>3</strong>Fighter jets</span>
          <span><strong>2P</strong>Local multiplayer</span>
        </div>
      </div>
    )
  if (id === 'sony') return <Studio paused={paused} />
  if (id === 'nexus')
    return (
      <div className="sample">
        <h3>Try a stock reservation</h3>
        <div className="quantity" aria-live="polite">
          {['On hand', 'Reserved', 'Available'].map((title, i) => (
            <div key={title}>
              <strong>
                {
                  [
                    [100, 0, 100],
                    [100, 20, 80],
                    [80, 0, 80],
                  ][step][i]
                }
              </strong>
              {title}
            </div>
          ))}
        </div>
        <button className="pill solid" onClick={() => go((step + 1) % 3)}>
          {['Reserve 20 units', 'Dispatch 20 units', 'Reset stock'][step]} <FiArrowRight />
        </button>
      </div>
    )
  if (id === 'apple')
    return (
      <div className="sample">
        <div className="filters">
          {['Desktop', 'Phone'].map((label, i) => (
            <button key={label} aria-pressed={i === step} onClick={() => go(i)}>
              {i ? <FiSmartphone /> : <FiMonitor />}
              {label}
            </button>
          ))}
        </div>
        <div className={'device' + (step ? ' phone' : '')}>
          <strong>iPhone</strong>
          <span>Designed to fit every screen.</span>
          <img src="./images/apple.png" alt="iPhone landing page study" />
        </div>
      </div>
    )
  const filters = ['All', 'Leather', 'Metal', 'Silicone']
  const items = [
    ['Heritage', 1],
    ['Slate', 2],
    ['Sprint', 3],
    ['Cocoa', 1],
    ['Silver', 2],
  ] as const
  return (
    <div className="sample">
      <div className="filters">
        {filters.map((label, i) => (
          <button key={label} aria-pressed={step === i} onClick={() => go(i)}>
            {label}
          </button>
        ))}
      </div>
      <div className="products" aria-live="polite">
        {items
          .filter(([, type]) => !step || type === step)
          .map(([label, type]) => (
            <div key={label}>
              <FiWatch />
              <b>{label}</b>
              {filters[type]}
            </div>
          ))}
      </div>
    </div>
  )
}
function Details({ project, close, paused }: { project: Project; close: () => void; paused: boolean }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!,
      previous = document.activeElement
    el.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      el.close()
      document.body.style.overflow = ''
      ;(previous as HTMLElement)?.focus({ preventScroll: true })
    }
  }, [])
  return (
    <dialog
      id="case"
      ref={ref}
      className={project.id === 'sony' ? 'studio' : ''}
      aria-labelledby="caseTitle"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="inside">
        <div className="casebar">
          {project.category}
          <button className="circle" aria-label="Close project" onClick={close}>
            <FiX />
          </button>
        </div>
        <div id="body">
          <h2 id="caseTitle">{project.name}</h2>
          <div className="tags">
            {project.tags.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
          <p>{project.text}</p>
          <Sample id={project.id} paused={paused} />
          <p>{project.note}</p>
          {'link' in project && (
            <a className="pill" href={project.link} target="_blank" rel="noreferrer">
              Open live app <FiArrowUpRight />
            </a>
          )}
        </div>
      </div>
    </dialog>
  )
}
function tilt(e: PointerEvent<HTMLButtonElement>) {
  if (e.pointerType !== 'mouse') return
  const el = e.currentTarget,
    r = el.getBoundingClientRect(),
    x = (e.clientX - r.left) / r.width,
    y = (e.clientY - r.top) / r.height
  el.style.setProperty('--tilt', 'rotateY(' + (x - 0.5) * 9 + 'deg) rotateX(' + (0.5 - y) * 9 + 'deg)')
  el.style.setProperty('--mx', x * 100 + '%')
  el.style.setProperty('--my', y * 100 + '%')
}
export function Work({ paused }: { paused: boolean }) {
  const [selected, select] = useState<Project | null>(null)
  const [nav, arrows] = useState([false, true])
  const track = useRef<HTMLDivElement>(null)
  const move = (sign: number) => {
    const el = track.current!
    const w = el.children[1].getBoundingClientRect().left - el.children[0].getBoundingClientRect().left
    el.scrollBy({ left: sign * w, behavior: paused ? 'instant' : 'smooth' })
  }
  useEffect(() => {
    const el = track.current!
    const update = () => arrows([el.scrollLeft > 2, el.scrollLeft + el.clientWidth < el.scrollWidth - 2])
    el.addEventListener('scroll', update, { passive: true })
    const obs = new ResizeObserver(update)
    obs.observe(el)
    return () => {
      el.removeEventListener('scroll', update)
      obs.disconnect()
    }
  }, [])
  return (
    <section className="section work" id="work">
      <div className="heading reveal">
        <div>
          <div className="eyebrow">Projects</div>
          <h2>
            Selected work<span>.</span>
          </h2>
        </div>
        <div className="arrows">
          <button
            className="circle"
            disabled={!nav[0]}
            aria-label="Previous project"
            onClick={() => move(-1)}
          >
            <FiArrowLeft />
          </button>
          <button
            className="circle"
            disabled={!nav[1]}
            aria-label="Next project"
            onClick={() => move(1)}
          >
            <FiArrowRight />
          </button>
        </div>
      </div>
      <div className="track reveal" role="group" ref={track} aria-label="Portfolio projects">
        {projects.map((p) => (
          <button
            key={p.id}
            className={'project ' + p.id}
            onClick={() => select(p)}
            onPointerMove={paused ? undefined : tilt}
            onPointerLeave={(e) => e.currentTarget.style.removeProperty('--tilt')}
            aria-haspopup="dialog"
          >
            <span className="picture">
              <img src={'./images/' + p.image} loading="lazy" alt="" />
            </span>
            <span className="project-meta">
              <span>
                <small>{p.category}</small>
                <strong>{p.name}</strong>
              </span>
              <span className="circle">
                <FiArrowUpRight />
              </span>
            </span>
          </button>
        ))}
      </div>
      {selected && <Details project={selected} close={() => select(null)} paused={paused} />}
    </section>
  )
}
