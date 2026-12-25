import { useEffect, useRef, useState } from 'react'
import {
  FiArrowDown,
  FiArrowUpRight,
  FiDownload,
  FiMail,
  FiRefreshCw,
  FiMoon,
  FiSun,
  FiX,
  FiMenu,
  FiPause,
  FiPlay,
} from 'react-icons/fi'
import { FaGithub, FaLinkedinIn } from 'react-icons/fa6'
import { profile } from '../data/profile'
import { Avatar } from '../avatar/Avatar'

const sections = ['Home', 'About', 'Work', 'Journey', 'Contact']
const socials = [
  { label: 'GitHub', href: profile.github, Icon: FaGithub },
  { label: 'LinkedIn', href: profile.linkedin, Icon: FaLinkedinIn },
  { label: 'Email', href: 'mailto:' + profile.email, Icon: FiMail },
]
export function Socials() {
  return (
    <div className="socials">
      {socials.map(({ label, href, Icon }) => (
        <a
          key={label}
          href={href}
          aria-label={label}
          title={label}
          target={label === 'Email' ? undefined : '_blank'}
          rel="noreferrer"
        >
          <Icon />
        </a>
      ))}
    </div>
  )
}
export function Header({ light, toggle }: { light: boolean; toggle: () => void }) {
  const [current, set] = useState('home')
  const [open, menu] = useState(false)
  const head = useRef<HTMLElement>(null)
  useEffect(() => {
    const ids = sections.map((title) => document.getElementById(title.toLowerCase())!)
    const check = () => {
      const after = scrollY + innerHeight >= document.documentElement.scrollHeight - 3
      const active = ids.filter((item) => item.getBoundingClientRect().top <= innerHeight * 0.4).pop()
      set(after ? 'contact' : active?.id || 'home')
      head.current?.classList.toggle('scrolled', scrollY > 40)
    }
    function close(e: KeyboardEvent) {
      if (e.key === 'Escape') menu(false)
    }
    check()
    window.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check)
    window.addEventListener('keydown', close)
    return () => {
      window.removeEventListener('scroll', check)
      window.removeEventListener('resize', check)
      window.removeEventListener('keydown', close)
    }
  }, [])
  return (
    <header className={'topbar' + (open ? ' expanded' : '')} ref={head}>
      <a className="logo" href="#home" aria-label="Kanishkar home" onClick={() => menu(false)}>
        <img src="./images/mark.svg" width="44" height="39" alt="" />
      </a>
      <nav id="links" aria-label="Main">
        {sections.map((title) => {
          const hash = title.toLowerCase()
          return (
            <a
              href={'#' + hash}
              key={hash}
              aria-current={current === hash ? 'location' : undefined}
              onClick={() => menu(false)}
            >
              {title}
            </a>
          )
        })}
      </nav>
      <div className="actions">
        <button
          className="circle theme"
          aria-label={'Switch to ' + (light ? 'dark' : 'light') + ' mode'}
          onClick={toggle}
        >
          {light ? <FiMoon /> : <FiSun />}
        </button>
        <a className="pill resume" href={profile.resume} download>
          Resume <FiDownload />
        </a>
        <button
          className="menu circle"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="links"
          onClick={() => menu(!open)}
        >
          {open ? <FiX /> : <FiMenu />}
        </button>
      </div>
    </header>
  )
}
function Spark({ number }: { number: number }) {
  return (
    <svg className={'spark s' + number} viewBox="0 0 54 65" aria-hidden="true">
      <defs>
        <linearGradient id={'glint' + number} x2="1" y2=".45">
          <stop stopColor="#6755ba" />
          <stop offset=".35" stopColor="#fff" />
          <stop offset=".65" stopColor="#c6abff" />
          <stop offset="1" stopColor="#8261d0" />
        </linearGradient>
      </defs>
      <path
        fill={'url(#glint' + number + ')'}
        d="M27 0C30 25 32 29 54 32.5C32 36 30 40 27 65C24 40 22 36 0 32.5C22 29 24 25 27 0"
      />
    </svg>
  )
}
const stars = Array.from({ length: 68 }, (_, i) => ({
  left: ((i * 61.834) % 100) + '%',
  top: ((i * i * 5.47) % 96) + '%',
  opacity: 0.12 + (i % 6) * 0.08,
  width: 1 + (i % 3) * 0.55,
  height: 1 + (i % 3) * 0.55,
  animationDelay: -i * 0.64 + 's',
}))
export function Hero({ paused, pause }: { paused: boolean; pause: () => void }) {
  const [look, change] = useState(0)
  const [role, setRole] = useState(0)
  const ref = useRef<HTMLElement>(null)
  const first = useRef<HTMLDivElement>(null),
    second = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (paused) return
    const timer = setInterval(() => {
      if (!document.hidden) setRole((i) => 1 - i)
    }, 3700)
    return () => clearInterval(timer)
  }, [paused])
  useEffect(() => {
    const root = ref.current!
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    const onScroll = () => {
      const rect = root.getBoundingClientRect()
      const range = rect.height - root.querySelector('.screen')!.clientHeight
      const mobile = matchMedia('(max-width: 850px), (max-height: 520px)').matches
      const p = mobile ? 0 : Math.max(0, Math.min(1, -rect.top / range))
      const t = paused || reduce.matches ? Number(p > 0.5) : p * p * (3 - 2 * p)
      root.style.setProperty('--shift', String(t))
      root.style.setProperty('--intro', String(Math.max(0, 1 - t * 2.5)))
      root.style.setProperty('--about', String(Math.max(0, t * 2 - 0.99)))
      first.current!.toggleAttribute('inert', t >= 0.4)
      second.current!.toggleAttribute('inert', !mobile && t < 0.5)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [paused])
  const switchLabel = look ? 'Use animated likeness' : 'Use realistic likeness'
  return (
    <section id="home" className="sequence" ref={ref} aria-label="Introduction">
      <div id="about" className="about-anchor" />
      <div className="screen">
        <div className="dust" aria-hidden="true">
          {stars.map((style, i) => (
            <i style={style} key={i} />
          ))}
        </div>
        <div className="scene">
          <div className="lightpool" />
          <div className="orbit" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <Spark number={1} />
          <Spark number={2} />
          <Spark number={3} />
          <Avatar paused={paused} look={look} />
        </div>
        <div className="intro" ref={first}>
          <h1>
            <span className="greeting">Hello, I’m</span>
            {profile.name}
            <span className="dot">.</span>
          </h1>
          <div className="titles" role="group" aria-label="Software Engineer and AI & ML Engineer">
            <span className="role" aria-hidden="true">
              <span key={role}>{profile.roles[role]}</span>
            </span>
            <span aria-hidden="true">Engineer</span>
          </div>
          <div className="portrait-tools">
            <button
              className="switch pill"
              onClick={() => change((i) => 1 - i)}
              title={switchLabel}
              aria-label={switchLabel}
            >
              <FiRefreshCw /> {look ? 'Avatar view' : 'Portrait view'}
            </button>
            <button
              className="circle pause"
              onClick={pause}
              aria-label={paused ? 'Play motion' : 'Pause motion'}
              title={paused ? 'Play motion' : 'Pause motion'}
            >
              {paused ? <FiPlay /> : <FiPause />}
            </button>
          </div>
          <div className="base">
            <Socials />
            <a href="#about" className="scroll">
              <span>
                <FiArrowDown />
              </span>{' '}
              Scroll to explore
            </a>
            <a href="#contact" className="available">
              <i />
              Available for work
            </a>
          </div>
        </div>
        <div className="bio" ref={second}>
          <div className="eyebrow">About me</div>
          <h2>
            Hi, I’m {profile.name}
            <span>.</span>
          </h2>
          <p>{profile.intro}</p>
          <p>{profile.beyond}</p>
          <p>{profile.closing}</p>
          <p className="languages">
            <b>
              Tamil <span>Native</span>
            </b>{' '}
            <b>
              English <span>Professional</span>
            </b>{' '}
            <b>
              Telugu <span>Conversational</span>
            </b>
          </p>
          <a className="pill solid" href="#work">
            See my work <FiArrowUpRight />
          </a>
        </div>
      </div>
    </section>
  )
}
