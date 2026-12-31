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
        <div className="max-w-md rounded-2xl border border-slate-700/60 bg-[#0b1426] p-8 text-center">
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
              className="rounded-xl bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-300"
            >
              Reload Page
            </button>
            <a
              href="/"
              className="rounded-xl border border-slate-600 px-5 py-2.5 text-sm font-semibold text-slate-200 hover:bg-slate-800"
            >
              Home
            </a>
          </div>
        </div>
      </div>
    )
  }
}
