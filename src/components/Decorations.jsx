import { useMatch } from 'react-router-dom'
import '../styles/Decorations.css'
import '../styles/lms.css'

export default function Decorations({ children }) {
  const homepage = useMatch('/')
  return (
    <div className="festival-theme-wrapper">
      <div className={homepage ? 'festival-content' : 'festival-content lms'}>
        {children}
      </div>
    </div>
  )
}
