import { useEffect, useState } from 'react'
import {
  FiPlus,
  FiMinus,
  FiMapPin,
  FiRotateCcw,
  FiCrosshair,
  FiArrowUpRight,
  FiArrowUp,
  FiCheck,
  FiCopy,
} from 'react-icons/fi'
import { records, disciplines, profile } from '../data/profile'
import { Socials } from './Hero'
import { activateWidgets } from './widgets'

export function Skills({ light, paused }: { light: boolean; paused: boolean }) {
  const [active, set] = useState(0)
  useEffect(() => activateWidgets(!paused), [light, paused])
  return (
    <section className="section skills" aria-labelledby="skills">
      <div className="expertise reveal">
        <div className="eyebrow">Skills</div>
        <h2 id="skills">
          What I do<span>.</span>
        </h2>
        <div className="list">
          {disciplines.map((d, i) => (
            <div className="area" key={d.name}>
              <button
                aria-expanded={i === active}
                aria-controls={'skill-' + i}
                onClick={() => set(active === i ? -1 : i)}
              >
                {d.name}
                {active === i ? <FiMinus /> : <FiPlus />}
              </button>
              <div hidden={active !== i} id={'skill-' + i}>
                <p>{d.text}</p>
                <div className="tags">
                  {d.tools.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="extras reveal">
        <div className="glass map">
          <div className="map-text">
            <span>
              <FiMapPin />
              {profile.location}
            </span>
            <p>Open to relocation across India.</p>
            <button className="pill" id="locate">
              <FiCrosshair /> Locate Salem
            </button>
          </div>
          <canvas
            id="globe"
            tabIndex={0}
            aria-label="Earth. Drag or use arrow keys to rotate. Press Home to return to Salem."
          />
        </div>
        <div className="glass machine">
          <div className="panel-title">
            <h3>Nearest neighbors</h3>
            <button className="circle" id="reset-ml" aria-label="Reset prediction">
              <FiRotateCcw />
            </button>
          </div>
          <p>Move the ring to see how its three nearest points vote.</p>
          <canvas
            id="knn"
            width="800"
            height="310"
            tabIndex={0}
            aria-label="Nearest neighbors demo. Drag or use arrow keys to move the ring."
          />
          <output aria-live="polite" />
        </div>
      </div>
    </section>
  )
}
export function Journey() {
  const [current, choose] = useState(0)
  return (
    <section className="section journey reveal" id="journey">
      <div className="eyebrow">Background</div>
      <h2>
        My journey<span>.</span>
      </h2>
      <div className="filters">
        {records.map(({ title }, i) => (
          <button key={title} onClick={() => choose(i)} aria-pressed={current === i}>
            {title}
          </button>
        ))}
      </div>
      <div className="records" key={current} aria-live="polite">
        {records[current].items.map(([year, course, college, detail]) => (
          <div className="record" key={course}>
            <div>{year}</div>
            <div>
              <h3>{course}</h3>
              <p>{college}</p>
            </div>
            {detail && <div>{detail}</div>}
          </div>
        ))}
      </div>
    </section>
  )
}
export function Contact() {
  const [notice, notify] = useState('')
  useEffect(() => {
    if (!notice) return
    const id = setTimeout(() => notify(''), 2400)
    return () => clearTimeout(id)
  }, [notice])
  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email)
      notify('Email copied')
    } catch {
      const selection = window.getSelection(),
        r = document.createRange()
      r.selectNodeContents(document.getElementById('address')!)
      selection?.removeAllRanges()
      selection?.addRange(r)
      notify('Email selected. Use Copy to save it.')
    }
  }
  return (
    <footer className="section" id="contact">
      <div className="closing reveal">
        <div className="available">
          <i />
          Available for work
        </div>
        <h2>
          Let’s talk<span>.</span>
        </h2>
        <p>I’m looking for software engineering and AI &amp; ML roles.</p>
        <div className="email">
          <a href={'mailto:' + profile.email}>
            <span id="address">{profile.email}</span> <FiArrowUpRight />
          </a>
          <button className="circle" aria-label="Copy email" onClick={copy}>
            {notice === 'Email copied' ? <FiCheck /> : <FiCopy />}
          </button>
        </div>
      </div>
      <div className="foot">
        <span>
          © {new Date().getFullYear()} {profile.name}
        </span>
        <Socials />
        <a href="#home">
          Back to top <FiArrowUp />
        </a>
      </div>
      <div className={'toast' + (notice ? ' visible' : '')} role="status">
        {notice}
      </div>
    </footer>
  )
}
