import { useRef, useState } from 'react'
import { useInView } from 'framer-motion'
import { Atom, Award, BookOpen, ChevronDown, ClipboardCheck, FlaskConical, GraduationCap, Timer, Users } from 'lucide-react'
import { introduction, qualification, steps } from './content'

export function InstructorSection() {
  const [expanded, setExpanded] = useState(false)

  return (
    <section className="cb-wrap cb-section cb-about" id="about" aria-labelledby="instructor-title">
      <figure className="cb-photo" data-reveal="">
        <img src="/images/ashan-small.webp" width="640" height="960" alt="Ashan Umayanga" loading="lazy" />
        <img src="/images/logo.webp" width="100" height="100" alt="ChemBridge" loading="lazy" />
        <figcaption>
          <strong lang="si">අශාන් උමයංග</strong>
          <span><GraduationCap size={20} />{qualification}</span>
        </figcaption>
      </figure>
      <div data-reveal="">
        <p className="cb-label">Meet your instructor</p>
        <h2 id="instructor-title">Learn Chemistry with <span>Ashan Umayanga</span></h2>
        <p className="cb-slogan" lang="si">රසායනයේ රසය වෙනස්ම විදියකට රස ගන්න<br />මේක වෙනම Chemistry යක්..</p>
        <div lang="si" className="cb-bio">
          <p>{introduction[0]}</p>
          <div id="more-about" hidden={!expanded}>
            {introduction.slice(1).map(text => <p key={text}>{text}</p>)}
          </div>
        </div>
        <button className="cb-read" aria-controls="more-about" aria-expanded={expanded}
          onClick={() => {
            if (expanded) document.getElementById('about').scrollIntoView()
            setExpanded(!expanded)
          }}>
          {expanded ? 'Show Less' : 'Read More'} <ChevronDown size={17} />
        </button>
        <ul className="cb-qualities">
          <li><BookOpen />Clear explanations</li>
          <li><Users />Guided practice</li>
          <li><ClipboardCheck />Regular feedback</li>
        </ul>
      </div>
    </section>
  )
}

const icons = [Atom, FlaskConical, ClipboardCheck, Timer, Award]

function Stage({ item, index, active, onSelect }) {
  const ref = useRef(null)
  const reached = useInView(ref, { once: true, amount: 0.3 })
  const Icon = icons[index]
  return (
    <li ref={ref} data-reached={reached} style={{ '--delay': index * 70 + 'ms' }}>
      <button
        aria-pressed={active}
        onFocus={onSelect}
        onClick={onSelect}
        onMouseMove={event => {
          // Keyboard scrolling can move a new stage under a stationary pointer.
          if (active) return
          const focused = event.currentTarget.closest('ol').matches(':focus-within')
          if (!focused || event.movementX || event.movementY) onSelect()
        }}
      >
        <span className="cb-node"><Icon /><b>{item.step}</b></span>
        <strong>{item.title}</strong>
        <span>{item.description}</span>
      </button>
    </li>
  )
}

export function LearningJourney() {
  const [active, setActive] = useState(0)
  return (
    <section id="process" className="cb-journey cb-section" aria-labelledby="journey-title">
      <div className="cb-wrap">
        <div data-reveal="" className="cb-centered">
          <p className="cb-label">Our Methodology</p>
          <h2 id="journey-title">Your Journey to Chemistry Success</h2>
        </div>
        <ol lang="si">
          {steps.map((item, index) => (
            <Stage key={item.step} item={item} index={index} active={active === index}
              onSelect={() => setActive(index)} />
          ))}
        </ol>
      </div>
    </section>
  )
}
