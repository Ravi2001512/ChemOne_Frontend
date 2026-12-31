import { useRef, useState } from 'react'
import { useInView } from 'framer-motion'
import { Award, Expand, X, ZoomIn, ZoomOut } from 'lucide-react'

const description = 'ChemBridge first batch A/L examination results with student names and individual grades'

export default function ResultsShowcase() {
  const dialog = useRef(null)
  const frame = useRef(null)
  const nearby = useInView(frame, { once: true, margin: '500px 0px' })
  const [zoom, setZoom] = useState(1)
  const open = () => dialog.current.showModal()

  return (
    <section id="results" className="cb-results cb-section" aria-labelledby="results-title">
      <div className="cb-wrap" data-reveal="">
        <div>
          <Award size={48} strokeWidth={1.4} />
          <p className="cb-label">Student Achievements</p>
          <h2 id="results-title">Our First Batch Results</h2>
          <button className="cb-btn" onClick={open} aria-haspopup="dialog">
            <Expand size={18} />View Full Results
          </button>
        </div>
        <button ref={frame} className="cb-frame" onClick={open} aria-haspopup="dialog" aria-label="Enlarge first batch results">
          {nearby && <img src="/images/results.webp" width="960" height="959" loading="lazy" alt={description} />}
          <span className="cb-circle"><ZoomIn /></span>
        </button>
      </div>
      <dialog ref={dialog} aria-label="Full first batch results" className="cb-dialog"
        onClose={() => setZoom(1)} onClick={event => {
          if (event.target === event.currentTarget) dialog.current.close()
        }}>
        <div className="cb-tools">
          <button disabled={zoom === 1} aria-label="Zoom out" onClick={() => setZoom(zoom - 0.5)}><ZoomOut /></button>
          <output>{zoom * 100}%</output>
          <button disabled={zoom === 4} aria-label="Zoom in" onClick={() => setZoom(zoom + 0.5)}><ZoomIn /></button>
          <button aria-label="Close results" onClick={() => dialog.current.close()}><X /></button>
        </div>
        <div className="cb-zoom" tabIndex={0} role="region" aria-label="Scrollable results image">
          <img src="/results.jpg" width="1995" height="1992" loading="lazy" alt={description}
            style={{ width: zoom * 100 + '%' }} />
        </div>
      </dialog>
    </section>
  )
}
