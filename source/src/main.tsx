import { createRoot } from 'react-dom/client'
import { useState, useEffect, useLayoutEffect } from 'react'
import { gsap } from 'gsap'
import { Header, Hero } from './components/Hero'
import { Work } from './components/Work'
import { Skills, Journey, Contact } from './components/Background'
import './styles/base.css'
import './styles/hero.css'
import './styles/viewer.css'
import './styles/sections.css'
function App() {
  const [light, setLight] = useState(() => {
    try {
      return localStorage.getItem('kanishkar-theme') === 'light'
    } catch {
      return false
    }
  })
  const [paused, pause] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  useLayoutEffect(() => {
    if (location.hash) {
      const target = document.getElementById(location.hash.slice(1))
      if (target) target.scrollIntoView({ behavior: 'instant' })
    }
  }, [])
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = light ? 'light' : 'dark'
    document
      .querySelector('meta[name=theme-color]')
      ?.setAttribute('content', light ? '#f8f7ff' : '#09080e')
    try {
      localStorage.setItem('kanishkar-theme', light ? 'light' : 'dark')
    } catch {}
  }, [light])
  useEffect(() => {
    document.documentElement.classList.toggle('paused', paused)
    if (paused) return
    const obs = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            gsap.fromTo(
              e.target,
              { opacity: 0, y: 32 },
              { opacity: 1, y: 0, duration: 0.85, ease: 'power3.out', clearProps: 'opacity,transform' },
            )
            obs.unobserve(e.target)
          }
        }),
      { threshold: 0.03 },
    )
    document.querySelectorAll('.reveal').forEach((el) => obs.observe(el))
    const buttons = document.querySelectorAll<HTMLElement>('.resume,.solid,.socials a')
    function attract(e: PointerEvent) {
      if (e.pointerType !== 'mouse') return
      const el = e.currentTarget as HTMLElement,
        r = el.getBoundingClientRect()
      gsap.to(el, {
        x: (e.clientX - r.left - r.width / 2) * 0.2,
        y: (e.clientY - r.top - r.height / 2) * 0.23,
        duration: 0.35,
        overwrite: true,
      })
    }
    function release(e: PointerEvent) {
      gsap.to(e.currentTarget, {
        x: 0,
        y: 0,
        duration: 0.72,
        ease: 'elastic.out(1,0.4)',
        overwrite: true,
      })
    }
    buttons.forEach((el) => {
      el.addEventListener('pointermove', attract)
      el.addEventListener('pointerleave', release)
    })
    return () => {
      obs.disconnect()
      buttons.forEach((el) => {
        el.removeEventListener('pointermove', attract)
        el.removeEventListener('pointerleave', release)
      })
    }
  }, [paused])
  return (
    <>
      <a className="skip" href="#work">
        Skip to projects
      </a>
      <Header light={light} toggle={() => setLight(!light)} />
      <main>
        <Hero paused={paused} pause={() => pause(!paused)} />
        <Work paused={paused} />
        <Skills paused={paused} light={light} />
        <Journey />
      </main>
      <Contact />
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
