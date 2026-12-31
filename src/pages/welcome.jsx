import { useEffect, useState } from 'react'
import { inView } from '../components/home/useReveal'
import HomeNavbar from '../components/home/HomeNavbar'
import { FeatureStrip, HeroSection } from '../components/home/HeroSection'
import { InstructorSection, LearningJourney } from '../components/home/Learning'
import ResultsShowcase from '../components/home/ResultsShowcase'
import ClassSchedule from '../components/home/ClassSchedule'
import { ContactSection, HomeFooter, WhatsAppButton } from '../components/home/Community'
import '../styles/home.css'

const title = 'ChemBridge | A/L Chemistry with Ashan Umayanga'
const description = 'Explore A/L Chemistry classes with Ashan Umayanga in Sri Lanka. Find class times, theory lessons, daily worksheets, weekly spot tests and exam practice.'

export default function Welcome() {
  const [filter, setFilter] = useState({ year: '', type: '' })
  useEffect(() => {
    const previousTitle = document.title
    const meta = document.querySelector('meta[name="description"]')
    const previousDescription = meta.content
    document.title = title
    meta.content = description
    return () => {
      document.title = previousTitle
      meta.content = previousDescription
    }
  }, [])

  useEffect(() => {
    if (!window.IntersectionObserver) return
    return inView('.cb-home [data-reveal]', element => {
      element.classList.add('cb-arrive')
    }, { margin: '0px 0px -4% 0px' })
  }, [])

  return (
    <div className="cb-home">
      <a className="cb-skip" href="#home">Skip to content</a>
      <HomeNavbar />
      <main>
        <HeroSection />
        <FeatureStrip />
        <InstructorSection />
        <LearningJourney />
        <ResultsShowcase />
        <ClassSchedule filter={filter} setFilter={setFilter} />
        <ContactSection />
      </main>
      <HomeFooter setFilter={setFilter} />
      <WhatsAppButton />
    </div>
  )
}
