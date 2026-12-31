import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { sections } from './content'

export function Brand() {
  return (
    <a className="cb-brand" href="#home" aria-label="ChemBridge home">
      <span className="cb-mark"><img src="/images/logo.webp" width="80" height="80" alt="" /></span>
      <span>Chem<span>Bridge</span></span>
    </a>
  )
}

export default function HomeNavbar() {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('home')
  const [compact, setCompact] = useState(false)
  const toggle = useRef(null)
  const nav = useRef(null)
  const links = useRef(null)

  useEffect(() => {
    const row = links.current
    const selected = row.querySelector('[aria-current]')
    function alignIndicator() {
      row.style.setProperty('--link-x', selected.offsetLeft + 'px')
      row.style.setProperty('--link-width', selected.offsetWidth + 'px')
    }
    alignIndicator()
    const observer = new ResizeObserver(alignIndicator)
    observer.observe(row)
    return () => observer.disconnect()
  }, [active])

  useEffect(() => {
    const targets = sections.map(([id]) => document.getElementById(id))
    function update() {
      setCompact(window.scrollY > 40)
      const bottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
      const current = targets.findLast(el => el.getBoundingClientRect().top <= window.innerHeight * 0.35)
      setActive(bottom ? 'contact' : current?.id ?? 'home')
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const close = event => {
      if (!nav.current.contains(event.target)) setOpen(false)
    }
    const escape = event => {
      if (event.key === 'Escape') {
        setOpen(false)
        toggle.current.focus()
      }
    }
    const desktop = window.matchMedia('(min-width: 1000px)')
    const resize = () => setOpen(false)
    document.addEventListener('pointerdown', close)
    document.addEventListener('focusin', close)
    document.addEventListener('keydown', escape)
    desktop.addEventListener('change', resize)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('focusin', close)
      document.removeEventListener('keydown', escape)
      desktop.removeEventListener('change', resize)
    }
  }, [open])

  return (
    <header className="cb-header" data-compact={compact}>
      <nav ref={nav} aria-label="Main" className="cb-nav" data-open={open}
        onClick={event => { if (event.target.closest('a')) setOpen(false) }}>
        <Brand />
        <Link className="cb-login cb-btn" to="/login">
          <span><span className="cb-student">Student </span>Sign In</span><ArrowUpRight size={18} />
        </Link>
        <button ref={toggle} className="cb-menu" aria-expanded={open} aria-controls="home-links"
          aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
        <div ref={links} id="home-links" className="cb-links">
          {sections.map(([id, label]) => (
            <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined}>
              {label}
            </a>
          ))}
        </div>
      </nav>
    </header>
  )
}
