import { useEffect, useRef } from 'react'
import { X, AlertTriangle } from 'lucide-react'

export default function ConfirmationModal({
  isOpen, onClose, onConfirm, title = 'Confirm Action', message = 'Are you sure you want to proceed?',
  confirmText = 'Confirm', cancelText = 'Cancel', type = 'danger'
}) {
  const modal = useRef(null)
  useEffect(() => {
    const node = modal.current
    if (isOpen) node.showModal()
    return () => node?.close()
  }, [isOpen])
  if (!isOpen) return null
  return <dialog ref={modal} className="lm-dialog" aria-label={title} onCancel={onClose}
    onClick={e => {
      if (e.target !== modal.current) return
      const {left, right, top, bottom} = modal.current.getBoundingClientRect()
      if (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom) onClose()
    }}>
    <header>
      <AlertTriangle color={type === 'danger' ? 'var(--error)' : type === 'warning' ? 'var(--warning)' : 'var(--cyan)'}/>
      <button type="button" className="lms-icon" onClick={onClose} aria-label="Close"><X/></button>
    </header>
    <h2>{title}</h2>
    <div className="lms-note">{message}</div>
    <footer>
      <button type="button" onClick={onClose} className="lms-button">{cancelText}</button>
      <button type="button" onClick={() => {onConfirm(); onClose()}}
        className={'lms-button lms-primary ' + type}>{confirmText}</button>
    </footer>
  </dialog>
}
