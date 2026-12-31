import { useEffect, useRef } from 'react'
import { inView, useInView } from 'framer-motion'
import { ArrowUp, ArrowUpRight, Phone } from 'lucide-react'
import { FaFacebook, FaWhatsapp, FaYoutube } from 'react-icons/fa'
import ChemAtomCanvas from '../ChemAtomCanvas'
import { Brand } from './HomeNavbar'
import { phones, sections, socialLinks, years } from './content'

const channels = [
  [FaWhatsapp, 'WhatsApp', 'Join WhatsApp Channel'],
  [FaYoutube, 'YouTube', 'Visit YouTube Channel'],
  [FaFacebook, 'Facebook', 'Follow Facebook'],
]

function Socials({ compact = false }) {
  return (
    <div className={compact ? 'cb-icons' : 'cb-socials'}>
      {channels.map(channel => {
        const [Icon, name, action] = channel
        return (
          <a key={name} href={socialLinks[name]} target="_blank" rel="noopener noreferrer" aria-label={action}>
            <Icon size={22} aria-hidden="true" />
            {!compact && <>{action}<ArrowUpRight size={17} /></>}
          </a>
        )
      })}
    </div>
  )
}

function Phones({ compact = false }) {
  return phones.map(({ role, name, number }) => (
    <a key={role} className="cb-phone" href={'tel:' + number.replaceAll(' ', '')}>
      {!compact && <Phone size={21} />}
      <span>Contact {role}{!compact && <strong>{name}</strong>}</span>
      <b>{number}</b>
    </a>
  ))
}

export function ContactSection() {
  const contact = useRef(null)
  const visible = useInView(contact)
  return (
    <section ref={contact} id="contact" className="cb-wrap cb-section" aria-labelledby="contact-title">
      <div className="cb-community" data-reveal="">
        <div>
          <h2 id="contact-title">Ready to Start Your Chemistry Journey?</h2>
          <p>Connect with ChemBridge and take the next step towards your A/L Chemistry goals.</p>
          <Socials />
        </div>
        <div className="cb-atom">
          {visible && <ChemAtomCanvas desktopCenter={{ x: 0.5, y: 0.5 }} mobileCenter={{ x: 0.5, y: 0.5 }}
            mobileScale={1.9} desktopScale={1.8} />}
        </div>
        <div className="cb-calls"><Phones /></div>
      </div>
    </section>
  )
}

export function WhatsAppButton() {
  const button = useRef(null)
  useEffect(() => {
    const link = button.current
    const blocking = new Set()
    link.classList.add('cb-visible')
    return inView('#home, #contact, .cb-footer', element => {
      blocking.add(element)
      link.classList.remove('cb-visible')
      return () => {
        blocking.delete(element)
        if (!blocking.size) link.classList.add('cb-visible')
      }
    })
  }, [])
  return (
    <a ref={button} className="cb-float cb-circle" href={socialLinks.WhatsApp} aria-label="Open ChemBridge WhatsApp channel"
      target="_blank" rel="noopener noreferrer">
      <FaWhatsapp size={25} aria-hidden="true" />
    </a>
  )
}

export function HomeFooter({ setFilter }) {
  return (
    <footer className="cb-footer">
      <div className="cb-wrap">
        <div className="cb-columns">
          <div>
            <Brand />
            <p>A/L Chemistry with Ashan Umayanga in Walasmulla, Tangalle and Middeniya, Sri Lanka.</p>
            <Socials compact />
          </div>
          <nav aria-label="Footer">
            <h3>Explore</h3>
            {sections.map(([id, name]) => <a key={id} href={'#' + id}>{name}</a>)}
          </nav>
          <nav aria-label="Class years">
            <h3>Classes</h3>
            {years.map(year => <a key={year} href="#classes" onClick={() => setFilter({ year, type: '' })}>
              {year} A/L
            </a>)}
          </nav>
          <div>
            <h3>Contact</h3>
            <Phones compact />
          </div>
        </div>
        <div className="cb-bottom">
          <small>© {new Date().getFullYear()} ChemBridge. All rights reserved.</small>
          <a href="#home" className="cb-circle" aria-label="Back to top"><ArrowUp size={19} /></a>
        </div>
      </div>
    </footer>
  )
}
