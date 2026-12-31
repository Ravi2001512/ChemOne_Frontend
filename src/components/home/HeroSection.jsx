import { useEffect, useRef, useState } from 'react'
import { useInView } from './useReveal'
import {
  ArrowRight, BookOpen, ChartNoAxesCombined, ChevronDown, ClipboardCheck, Files,
  FilePenLine, FlaskConical, GraduationCap, Pause, Phone, Play, Target,
} from 'lucide-react'
import { qualification } from './content'

const poster = '/images/chemistry-hero-poster.webp'
const reduced = '(prefers-reduced-motion: reduce)'
const lightweight = '(max-width: 767px), (prefers-reduced-data: reduce)'
const saveData = () => window.matchMedia(lightweight).matches || navigator.connection?.saveData === true

function MolecularLayer({ playing }) {
  const layer = useRef(null)

  useEffect(() => {
    if (!playing || navigator.maxTouchPoints || navigator.hardwareConcurrency <= 2 ||
        navigator.deviceMemory <= 2) return

    const element = layer.current
    const desktop = window.matchMedia('(min-width: 1000px) and (hover: hover) and (pointer: fine)')
    let frame
    function reset() {
      cancelAnimationFrame(frame)
      element.style.removeProperty('translate')
    }
    function track({ clientX, clientY, pointerType }) {
      if (pointerType !== 'mouse') return
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const x = (clientX / window.innerWidth - 0.5) * 16
        const y = (clientY / window.innerHeight - 0.5) * 10
        element.style.translate = x + 'px ' + y + 'px'
      })
    }
    function sync() {
      reset()
      if (desktop.matches) window.addEventListener('pointermove', track, { passive: true })
      else window.removeEventListener('pointermove', track)
    }
    sync()
    desktop.addEventListener('change', sync)
    document.addEventListener('pointerleave', reset)
    return () => {
      desktop.removeEventListener('change', sync)
      document.removeEventListener('pointerleave', reset)
      window.removeEventListener('pointermove', track)
      reset()
    }
  }, [playing])

  return (
    <div ref={layer} className="cb-molecules">
      <svg className="cb-bonds" viewBox="0 0 320 280">
        <g id="cb-compound" fill="none" stroke="currentColor" strokeWidth="1.4">
          <path d="M10 88 70 53l60 35v70l-60 35-60-35zM21 95v57m49 29 49-29m-49-87 49 29M130 88l60-35 60 35v70l-60 35-60-35m60-105V0m0 193v69m60-104 60 35M10 88l-40-23" />
          {[[70,53],[130,88],[130,158],[190,53],[250,88],[250,158],[190,193],[190,262],[310,193]].map(([x,y]) =>
            <circle key={x + '-' + y} cx={x} cy={y} r="5" fill="currentColor" />
          )}
        </g>
      </svg>
      <svg className="cb-trace" viewBox="0 0 320 280"><use href="#cb-compound" /></svg>
    </div>
  )
}

function ChemistryBackground({ visible }) {
  const video = useRef(null)
  const [still, setStill] = useState(() => window.matchMedia(reduced).matches)
  const [light, setLight] = useState(saveData)
  const [paused, setPaused] = useState(false)
  const [failed, setFailed] = useState(false)
  const [hidden, setHidden] = useState(document.hidden)
  const [videoReady, setVideoReady] = useState(false)
  const playing = visible && !paused && !hidden && videoReady
  const useVideo = !light && !still && !failed

  useEffect(() => {
    if (!useVideo || videoReady) return
    let timer
    let idleId
    const activate = () => setVideoReady(true)
    if ('requestIdleCallback' in window) {
      idleId = window.requestIdleCallback(activate, { timeout: 1500 })
    } else {
      timer = setTimeout(activate, 350)
    }
    return () => {
      if (idleId !== undefined && 'cancelIdleCallback' in window) window.cancelIdleCallback(idleId)
      if (timer !== undefined) clearTimeout(timer)
    }
  }, [useVideo, videoReady])

  useEffect(() => {
    const motion = window.matchMedia(reduced)
    const data = window.matchMedia(lightweight)
    const update = () => {
      setStill(motion.matches)
      setLight(saveData())
    }
    const visibility = () => setHidden(document.hidden)
    motion.addEventListener('change', update)
    data.addEventListener('change', update)
    navigator.connection?.addEventListener('change', update)
    document.addEventListener('visibilitychange', visibility)
    return () => {
      motion.removeEventListener('change', update)
      data.removeEventListener('change', update)
      navigator.connection?.removeEventListener('change', update)
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [])

  useEffect(() => {
    const element = video.current
    if (!element) return
    if (playing) {
      element.play().catch(error => {
        if (error.name !== 'AbortError') setPaused(true)
      })
    } else element.pause()
  }, [playing, useVideo])

  return (
    <>
      <div className="cb-scene" aria-hidden="true" data-playing={playing}>
        <img src={poster} alt="" fetchPriority="high" width="1280" height="720" />
        {useVideo && videoReady && (
          <video ref={video} autoPlay={playing} muted playsInline loop preload="none"
            poster={poster} src="/bg.mp4" onError={() => setFailed(true)} />
        )}
        <MolecularLayer playing={playing && useVideo} />
      </div>
      {useVideo && (
        <button className="cb-pause cb-circle" aria-label={paused ? 'Play background video' : 'Pause background video'}
          onClick={() => setPaused(!paused)}>
          {paused ? <Play size={16} fill="currentColor" /> : <Pause size={16} fill="currentColor" />}
        </button>
      )}
    </>
  )
}

function Portrait() {
  return (
    <figure className="cb-portrait">
      {/* Outline in the original photo's 1024 x 1536 coordinate space. */}
      <svg width="0" height="0" aria-hidden="true">
        <defs>
          <clipPath id="instructor-outline" clipPathUnits="objectBoundingBox">
            <path transform="scale(.0009765625 .00065104167)" fillRule="evenodd" clipRule="evenodd"
              d="M451 282 L447 255 L448 229 Q426 216 435 192 L436 177 Q442 141 486 137
                L501 128 L519 130 L541 128 L569 132 L577 131 L591 138 Q655 149 670 180
                Q687 201 665 226 Q678 240 661 269 L650 308 Q669 310 658 337
                Q652 382 622 377 Q608 404 606 444 L626 477 L652 490 L704 510 L741 528
                Q773 535 799 554 Q803 557 810 581 Q834 630 844 666 Q850 688 850 715
                L854 734 Q880 766 873 789 L889 832 L892 851 Q918 897 879 963
                L139 949 Q99 923 116 866 Q118 843 136 816 L143 774 L163 744
                L185 685 L202 652 L212 615 L246 558 Q257 534 273 528 L309 515
                Q339 505 354 505 L409 487 L449 472 L470 441 Q446 412 448 370
                Q438 366 448 348 Q443 306 450 303 L450 293 Z
                M260 863 L289 805 L307 854 Z" />
          </clipPath>
        </defs>
      </svg>
      <div className="cb-cutout">
        <picture>
          <source media="(max-width: 767px)" srcSet="/images/ashan-small.webp" />
          <img src="/images/ashan.webp" width="1024" height="1536"
            alt="Ashan Umayanga teaching with a microphone" fetchPriority="high" />
        </picture>
      </div>
      <figcaption>
        <strong>Ashan Umayanga</strong>
        <span><GraduationCap size={19} /> {qualification}</span>
      </figcaption>
    </figure>
  )
}

export function HeroSection() {
  const hero = useRef(null)
  const visible = useInView(hero)
  return (
    <section ref={hero} id="home" className="cb-hero" aria-labelledby="hero-title" data-visible={visible}>
      <ChemistryBackground visible={visible} />
      <div className="cb-wrap cb-hero-grid">
        <div className="cb-intro">
          <p className="cb-kicker"><FlaskConical size={17} /> G.C.E. Advanced Level Chemistry</p>
          <h1 id="hero-title">Master <span>Chemistry.</span><br />Shape Your Future.</h1>
          <p lang="si">රසායන විද්‍යාව අවබෝධයෙන් ඉගෙන ගන්න.</p>
          <p className="cb-description">
            Build a strong understanding of chemistry through clear theory lessons, guided practice and <span>exam-focused</span> learning.
          </p>
          <div className="cb-actions">
            <a href="#classes" className="cb-btn cb-primary">View Classes <ArrowRight size={20} /></a>
            <a href="#contact" className="cb-btn"><Phone size={17} /> Contact Us</a>
          </div>
          <ul className="cb-highlights">
            <li><BookOpen /><span>Theory &amp; Revision</span></li>
            <li><ClipboardCheck /><span>Weekly Spot Tests</span></li>
            <li><Target /><span>Exam-Focused Practice</span></li>
          </ul>
        </div>
        <Portrait />
      </div>
      <a className="cb-scroll" href="#about" aria-label="Scroll to instructor"><i /><ChevronDown size={17} /></a>
    </section>
  )
}

const features = [
  [BookOpen, 'Structured Theory Lessons'],
  [FilePenLine, 'Daily Worksheets'],
  [ClipboardCheck, 'Weekly Spot Tests'],
  [Files, 'Past Paper Discussions'],
  [ChartNoAxesCombined, 'Progress Monitoring'],
]

export function FeatureStrip() {
  return (
    <div className="cb-strip">
      <ul className="cb-wrap" aria-label="Learning resources">
        {features.map(feature => {
          const [Icon, name] = feature
          return <li key={name}><Icon />{name}</li>
        })}
      </ul>
    </div>
  )
}
