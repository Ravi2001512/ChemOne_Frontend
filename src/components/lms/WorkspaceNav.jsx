import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ChevronDown, ChevronRight, LogOut, Menu, PanelLeft, X } from 'lucide-react'
import { Brand } from './AuthLayout'
import { navigation, currentUser } from './navigation'

export default function WorkspaceNav({ admin = false }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const user = currentUser()
  const guest = user.role === 'guest'
  const role = guest ? 'Guest' : admin ? 'Instructor' : 'Student'
  const name = user.name || role
  const { home, groups, modules, overview, settings, shortcuts } = navigation(admin, guest)
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('cb-compact') === 'true')
  const [tip, setTip] = useState(null)
  const [menu, setMenu] = useState(false)
  const drawer = useRef(null)
  const profile = useRef(null)
  const toggle = useRef(null)
  const edit = pathname.startsWith('/admin/spot-test/edit/')
  const test = pathname.startsWith('/student/spot-test/')
  const active = edit ? '/admin/manage-spot-test' : test ? '/student/spot-test'
    : pathname === '/admin/live-class' ? '/admin/live-classes' : pathname
  const title = edit ? 'Edit spot test' : test ? 'Spot test' :
    [overview, ...modules, ...shortcuts, settings].find(item => item?.to === active)?.title || 'ChemBridge'

  function logout() {
    sessionStorage.removeItem('token')
    sessionStorage.removeItem('user')
    navigate('/login')
  }

  useEffect(() => {
    const mq = matchMedia('(min-width: 1024px)')
    const closeDrawer = () => drawer.current?.close()
    mq.addEventListener('change', closeDrawer)
    return () => mq.removeEventListener('change', closeDrawer)
  }, [])

  useEffect(() => {
    if (!menu) return
    const dismiss = e => {
      if (!profile.current?.contains(e.target)) setMenu(false)
    }
    const escape = e => {
      if (e.key === 'Escape') {
        setMenu(false)
        toggle.current.focus()
      }
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
      document.removeEventListener('keydown', escape)
    }
  }, [menu])

  function close() {
    drawer.current?.close()
    setTip(null)
    setMenu(false)
  }
  function showTip(event) {
    const el = event.currentTarget
    if (!el.closest('aside[data-small=true]')) return
    const bounds = el.getBoundingClientRect()
    setTip({text:el.getAttribute('aria-label'), y:bounds.top + bounds.height/2})
  }
  const tipEvents = {
    onMouseEnter:showTip, onFocus:showTip,
    onMouseLeave:() => setTip(null), onBlur:() => setTip(null),
  }
  function item(link) {
    const Icon = link.icon
    return <Link key={link.to} to={link.to} aria-current={link.to === active ? 'page' : undefined}
      {...tipEvents} aria-label={link.title} onClick={close}>
      <Icon size={19}/><span>{link.title}</span>
    </Link>
  }
  const avatar = <span className="lm-avatar">{name.trim().split(/\s+/).slice(0,2).map(part => part[0]).join('').toUpperCase()}</span>
  const identity = <span className="lm-identity"><b>{name}</b><small>{role}</small></span>
  const signOut = <button onClick={logout} {...tipEvents} aria-label="Sign out"><LogOut size={18}/><span>Sign out</span></button>
  const links = <nav aria-label={role + ' navigation'}>
    {item(overview)}
    {groups.map(group => <div className="lm-nav-group" key={group.title}>
      <p>{group.title}</p>
      {group.links.map(item)}
    </div>)}
    {admin && <div className="lm-nav-group"><p>Quick actions</p>{shortcuts.map(item)}</div>}
    {!admin && settings && <div className="lm-nav-group">{item(settings)}</div>}
  </nav>
  const sidebar = <>
    <div className="lm-logo" onClick={close}><Brand to={home}/></div>
    {links}
    <div className="lm-user">{avatar}{identity}{signOut}</div>
  </>

  return <>
    <aside className="lm-rail" data-small={collapsed} onScrollCapture={() => setTip(null)}
      onKeyDown={e => { if (e.key === 'Escape') setTip(null) }}>{sidebar}</aside>
    {collapsed && tip && <div className="lm-nav-tip" aria-hidden="true" style={{top:tip.y}}>{tip.text}</div>}
    <header className="lm-bar">
      <button className="lms-icon lm-desktop" aria-label="Toggle sidebar" aria-expanded={!collapsed}
        onClick={() => {
          localStorage.setItem('cb-compact', String(!collapsed))
          setTip(null)
          setCollapsed(!collapsed)
        }}><PanelLeft size={20}/></button>
      <button className="lms-icon lm-mobile" aria-label="Open navigation" aria-haspopup="dialog"
        onClick={() => drawer.current.showModal()}><Menu size={22}/></button>
      <div className="lm-trail">
        <Link to={home}>{role} workspace</Link><ChevronRight size={15}/><strong>{title}</strong>
      </div>
      <div ref={profile} className="lm-profile">
        <button ref={toggle} aria-expanded={menu} aria-label="Account menu" onClick={() => setMenu(!menu)}>
          {avatar}{identity}<ChevronDown size={16}/>
        </button>
        {menu && <div className="lm-dropdown">
          {identity}
          {settings && item(settings)}
          {signOut}
        </div>}
      </div>
    </header>
    <dialog ref={drawer} aria-label="Navigation" className="lm-drawer" onClick={e => {
      if (e.target === drawer.current) close()
    }}>
      <div className="lm-rail">
        <button className="lms-icon" aria-label="Close navigation" onClick={close}><X size={21}/></button>
        {sidebar}
      </div>
    </dialog>
  </>
}
