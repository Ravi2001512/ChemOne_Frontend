import { createElement, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Atom, Boxes, ChevronRight, RefreshCw } from 'lucide-react'
import API from '../../services/api'
import WorkspaceNav from './WorkspaceNav'
import { currentUser, navigation } from './navigation'

function Summary({ module, endpoint, title, admin }) {
  const [attempt, retry] = useState(0)
  const [items, setItems] = useState(null)
  const Icon = module.icon
  const tests = endpoint === '/tests'
  const students = endpoint === '/auth/students'
  useEffect(() => {
    const controller = new AbortController()
    API.get(endpoint, {signal:controller.signal}).then(({data}) => {
      const list = tests ? data.success && data.tests : data
      if (!controller.signal.aborted) setItems(Array.isArray(list) ? list : false)
    }).catch(() => { if (!controller.signal.aborted) setItems(false) })
    return () => controller.abort()
  }, [endpoint, tests, attempt])
  if (items === null) return <div role="status" aria-label={'Loading ' + title} className="lm-skeleton"/>
  if (!items) return <section className="lm-stat">
    <p role="alert">Couldn’t load {title.toLowerCase()}.</p>
    <button className="lms-button" onClick={() => { setItems(null); retry(n => n+1) }}><RefreshCw size={15}/>Retry</button>
  </section>
  const count = tests ? items.filter(item => admin ? item.isPublished : item.isSubmitted).length
    : students ? items.length : items.filter(item => item.mySubmission).length
  const date = item => Date.parse(item.date || item.publishedAt || item.createdAt) || 0
  const recent = students ? [] : [...items].sort((a,b) => date(b)-date(a)).slice(0,2)
  return <Link className="lm-stat" to={module.to}>
    <span><Icon size={18}/>{title}<ChevronRight size={16}/></span>
    <strong>{tests ? count : items.length}</strong>
    {tests && items.length > 0 && <small> of {items.length}</small>}
    {!students && !tests && !admin && count > 0 && <small> · {count} submitted</small>}
    {recent.length > 0 && (
      <ul>{recent.map(item => <li key={item._id}>
        <span title={item.title || item.fileName}>{item.title || item.fileName}</span>
        <small>{tests && admin ? item.isPublished ? 'Published' : 'Draft'
          : tests && item.isSubmitted ? item.testType === 'mcq' && item.score != null ? item.score + ' / ' + item.totalMarks : 'Viewed'
          : date(item) ? new Date(date(item)).toLocaleDateString('en-GB',{day:'numeric',month:'short'}) : null}</small>
      </li>)}</ul>
    )}
  </Link>
}

function Shortcut({link}) {
  const Icon = link.icon
  const text = <>
    <span><Icon size={21}/></span>
    {link.external ? <ArrowUpRight size={16}/> : <ChevronRight size={16}/>}
    <h3>{link.title}</h3>
    {link.description && <p>{link.description}</p>}
  </>
  return link.external
    ? <a href={link.to} target="_blank" rel="noreferrer">{text}</a>
    : <Link to={link.to}>{text}</Link>
}

const structures = {
  title:'View VSPER 3D Structures', description:'Explore the app on Google Play.',
  external:true, icon:Boxes, to:'https://play.google.com/store/apps/details?id=com.joazco.vsper&hl=en_SG',
}

export default function Dashboard({ admin = false }) {
  const user = currentUser()
  const guest = user.role === 'guest'
  const {modules, groups, shortcuts} = navigation(admin, guest)
  const worksheets = modules.find(m => m.to.endsWith('worksheet'))
  const tests = modules.find(m => m.to.endsWith('spot-test'))
  const showSummary = sessionStorage.getItem('token') && user.role === (admin ? 'instructor' : 'student')
  if (!admin && !guest) groups.at(-1).links.push(structures)
  return <div>
    <WorkspaceNav admin={admin}/>
    <main className="lm-dashboard">
      <header className="lm-hero">
        <span className="lms-caption"><Atom size={18}/>ChemBridge · {admin ? 'Instructor' : guest ? 'Guest' : 'Student'}</span>
        <h1>{guest ? 'Welcome to ChemBridge' : 'Welcome back' + (user.name ? ', '+user.name.split(' ')[0] : '') + '!'}</h1>
        <p>{admin ? 'Manage your classes, assignments and assessments.' : guest
          ? 'Scan QR codes quickly using your device camera or an uploaded image.' : 'Ready to continue your chemistry journey?'}</p>
        {admin && <div>{shortcuts.slice(0,2).map(({to,title,icon:Icon},i) =>
          <Link className={'lms-button '+(!i ? 'lms-primary' : '')} key={to} to={to}>{createElement(Icon,{size:17})}{title}</Link>)}</div>}
      </header>
      {showSummary && <section className="lm-stats" aria-label="Overview">
        <Summary module={worksheets} endpoint="/worksheets" title={admin ? 'Worksheets' : 'Available worksheets'} admin={admin}/>
        <Summary module={tests} endpoint="/tests" title={admin ? 'Published tests' : 'Completed tests'} admin={admin}/>
        {admin && <Summary module={modules.find(m => m.to.endsWith('students'))} endpoint="/auth/students" title="Students" admin/>}
      </section>}
      <div className={admin ? 'lm-categories teaching' : 'lm-categories'}>
        {groups.map((group,index) => (
          <section key={group.title} className={index === 0 ? 'lm-core' : ''}>
            <h2>{group.title}</h2>
            <div className="lm-tools">
              {group.links.map(link => <Shortcut key={link.to} link={link}/>)}
              {admin && index === 1 && <Shortcut link={shortcuts[2]}/>}
            </div>
          </section>
        ))}
      </div>
    </main>
  </div>
}
