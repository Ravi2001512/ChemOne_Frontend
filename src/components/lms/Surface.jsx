import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { currentUser } from './navigation'
import { AlertCircle, RotateCw } from 'lucide-react'

export function PageHeader({title, description, children}) {
  return <header className="lm-heading">
    <div><h1>{title}</h1><p>{description}</p></div>
    {children}
  </header>
}

export function LoadError({message, retry, backTo, backLabel = 'Back to dashboard'}) {
  const dashboard = currentUser().role === 'instructor' ? '/admin' : '/student'
  return <div className="lm-load-error">
    <p role="alert"><AlertCircle size={20}/>{message}</p>
    <div>
      {retry && <button type="button" className="lms-button" onClick={retry}><RotateCw size={16}/>Retry</button>}
      <Link to={backTo || dashboard}>{backLabel}</Link>
    </div>
  </div>
}

export function Modal({label, onDismiss, children, ...props}) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return <dialog ref={ref} aria-label={label} onCancel={event => {
    event.preventDefault()
    onDismiss()
  }} className="lm-overlay"><div {...props}>{children}</div></dialog>
}
