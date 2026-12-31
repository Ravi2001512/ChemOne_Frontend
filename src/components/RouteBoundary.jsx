import { Component } from 'react'

const RELOAD_KEY = 'cb-chunk-reload'

function isChunkError(error) {
  const message = String(error?.message || '')
  return (
    message.includes('Failed to fetch dynamically imported module') ||
    message.includes('Importing a module script failed') ||
    message.includes('Loading chunk') ||
    message.includes('Unable to preload CSS')
  )
}

export function RouteLoader() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-screen items-center justify-center bg-[#050b18] text-slate-300"
    >
      <div className="flex flex-col items-center gap-3">
        <span
          aria-hidden="true"
          className="h-8 w-8 animate-spin rounded-full border-2 border-cyan-400/25 border-t-cyan-400"
        />
        <span className="text-sm font-medium tracking-wide text-slate-400">
          Loading…
        </span>
      </div>
    </div>
  )
}

export default class RouteBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, isChunk: false }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, isChunk: isChunkError(error) }
  }

  componentDidCatch(error) {
    if (isChunkError(error) && !sessionStorage.getItem(RELOAD_KEY)) {
      sessionStorage.setItem(RELOAD_KEY, '1')
      window.location.reload()
    }
  }

  handleReload = () => {
    sessionStorage.removeItem(RELOAD_KEY)
    window.location.reload()
  }

  render() {
    if (!this.state.hasError) return this.props.children
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#050b18] px-6 text-slate-100">
        <div className="max-w-md rounded-[24px] border border-white/12 bg-[#0a162a]/80 p-8 text-center shadow-[0_24px_70px_rgba(0,0,0,0.45)] backdrop-blur-xl">
          <h1 className="text-xl font-bold text-white">
            {this.state.isChunk ? 'Page update available' : 'Something went wrong'}
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            {this.state.isChunk
              ? 'A newer version of ChemBridge may have been deployed. Reload to continue.'
              : 'An unexpected error occurred while loading this page.'}
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={this.handleReload}
              className="rounded-[13px] bg-gradient-to-r from-[#22d3ee] to-[#38bdf8] px-5 py-2.5 text-sm font-bold text-[#041426] shadow-[0_8px_24px_rgba(34,211,238,0.24)] hover:brightness-110"
            >
              Reload Page
            </button>
            <a
              href="/"
              className="rounded-[13px] border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-slate-200 hover:border-cyan-400/50 hover:bg-cyan-400/10"
            >
              Home
            </a>
          </div>
        </div>
      </div>
    )
  }
}
