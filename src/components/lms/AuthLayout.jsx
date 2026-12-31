import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CircleAlert, Eye, EyeOff, LoaderCircle, LockKeyhole } from 'lucide-react'

export function Brand({ to = '/' }) {
  return <Link to={to} className="lms-brand">
    <img src="/images/logo.webp" alt="" /><span>Chem<b>Bridge</b></span>
  </Link>
}

export function AuthLayout({ title, subtitle, error, children }) {
  return <main className="auth-layout">
    <section className="auth-art">
      <Brand />
      <div>
        <p className="lms-caption">G.C.E. Advanced Level Chemistry</p>
        <h2>Welcome to <span>ChemBridge</span></h2>
        <p>Continue your chemistry learning journey with confidence.</p>
      </div>
      <strong>Ashan Umayanga</strong>
    </section>
    <section className="auth-panel">
      <div className="auth-form">
        <Link className="auth-home" to="/"><ArrowLeft size={17}/>Back to home</Link>
        <h1>{title}</h1>
        <p className="lms-note">{subtitle}</p>
        {error && <p role="alert" className="lms-alert"><CircleAlert size={18}/>{error}</p>}
        {children}
      </div>
    </section>
  </main>
}

export function Field({ label, type='text', icon=LockKeyhole, ...props }) {
  const Icon = icon
  const id = useId()
  const [visible, setVisible] = useState(false)
  const password = type === 'password'
  return <div className="auth-field">
    <label htmlFor={id}>{label}</label>
    <div>
      <Icon size={18} />
      <input id={id} type={password && visible ? 'text' : type} {...props} />
      {password && <button type="button" className="lms-icon" aria-label={(visible ? 'Hide ' : 'Show ') + label.toLowerCase()}
        onClick={() => setVisible(!visible)}>{visible ? <EyeOff size={18}/> : <Eye size={18}/>}</button>}
    </div>
  </div>
}

export function SubmitButton({ loading, children }) {
  return <button className="lms-button lms-primary" disabled={loading} aria-busy={loading} type="submit">
    {loading ? <><LoaderCircle className="animate-spin" size={18}/>Please wait…</> : <>{children}<ArrowRight size={18}/></>}
  </button>
}
