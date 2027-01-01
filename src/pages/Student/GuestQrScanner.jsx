import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Camera,
  CameraOff,
  Check,
  Copy,
  ExternalLink,
  ImageUp,
  QrCode,
  ScanLine,
  Trash2,
} from 'lucide-react'
import toast from 'react-hot-toast'
import WorkspaceNav from '../../components/lms/WorkspaceNav'

const READER_ID = 'guest-qr-reader'

function getSafeUrl(text) {
  try {
    const url = new URL(text.trim())
    if (url.protocol === 'http:' || url.protocol === 'https:') {
      return url.href
    }
  } catch {
    return null
  }
  return null
}

export default function GuestQrScanner() {
  const scannerRef = useRef(null)
  const fileInputRef = useRef(null)
  const lastScanRef = useRef({ text: '', at: 0 })

  const [scanning, setScanning] = useState(false)
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  const [history, setHistory] = useState([])
  const [copied, setCopied] = useState(false)

  const recordScan = useCallback((decodedText) => {
    const value = String(decodedText || '').trim()
    if (!value) return
    const now = Date.now()
    if (lastScanRef.current.text === value && now - lastScanRef.current.at < 2500) {
      return
    }
    lastScanRef.current = { text: value, at: now }
    const entry = {
      id: `${now}-${Math.random().toString(36).slice(2, 7)}`,
      text: value,
      url: getSafeUrl(value),
      scannedAt: new Date(now).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
    }
    setResult(entry)
    setCopied(false)
    setHistory((prev) => [entry, ...prev.filter((item) => item.text !== value)].slice(0, 10))
    toast.success('QR code scanned')
  }, [])

  const stopScanner = useCallback(async () => {
    const instance = scannerRef.current
    if (!instance) {
      setScanning(false)
      return
    }
    try {
      const state = instance.getState()
      // 2 = SCANNING, 3 = PAUSED
      if (state === 2 || state === 3) {
        await instance.stop()
      }
      instance.clear()
    } catch {
      // Ignore cleanup errors when camera is already released
    } finally {
      scannerRef.current = null
      setScanning(false)
    }
  }, [])

  useEffect(() => {
    return () => {
      const instance = scannerRef.current
      if (!instance) return
      scannerRef.current = null
      Promise.resolve()
        .then(() => {
          const state = instance.getState()
          if (state === 2 || state === 3) return instance.stop()
          return null
        })
        .then(() => instance.clear())
        .catch(() => {})
    }
  }, [])

  const startScanner = async () => {
    setError('')
    setStarting(true)
    try {
      await stopScanner()
      const { Html5Qrcode } = await import('html5-qrcode')
      const instance = new Html5Qrcode(READER_ID)
      scannerRef.current = instance
      await instance.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 240, height: 240 }, aspectRatio: 1 },
        (decodedText) => {
          recordScan(decodedText)
        },
        () => {}
      )
      setScanning(true)
    } catch (err) {
      scannerRef.current = null
      setScanning(false)
      const message = String(err?.message || err || '')
      if (message.toLowerCase().includes('permission') || message.includes('NotAllowedError')) {
        setError('Camera permission denied. Allow camera access or upload a QR code image.')
      } else {
        setError('Could not start camera. You can still upload a QR code image below.')
      }
    } finally {
      setStarting(false)
    }
  }

  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setError('')
    try {
      await stopScanner()
      const { Html5Qrcode } = await import('html5-qrcode')
      const instance = new Html5Qrcode(READER_ID)
      scannerRef.current = instance
      const decodedText = await instance.scanFile(file, true)
      recordScan(decodedText)
    } catch {
      setError('No readable QR code found in that image. Try a clearer photo.')
    } finally {
      if (scannerRef.current) {
        try {
          scannerRef.current.clear()
        } catch {
          // Ignore clear errors after file scan
        }
        scannerRef.current = null
      }
    }
  }

  const handleCopy = async (text) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      toast.success('Copied to clipboard')
      setTimeout(() => setCopied(false), 1800)
    } catch {
      toast.error('Unable to copy text')
    }
  }

  return (
    <div>
      <WorkspaceNav />
      <main className="lm-dashboard">
        <header className="lm-hero">
          <span className="lms-caption">
            <ScanLine size={16} aria-hidden="true" />
            Guest QR Scanner
          </span>
          <h1>Scan QR Codes</h1>
          <p>
            Use your camera or upload an image to decode QR codes directly in your browser.
            Scans stay on this device.
          </p>
        </header>

        <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
          <section className="lm-pay-section" aria-labelledby="scanner-heading">
            <h2 id="scanner-heading">
              <b>
                <Camera size={15} aria-hidden="true" />
              </b>
              Camera Scanner
            </h2>
            <p>Point your device camera at any QR code inside the frame.</p>

            <div className="mt-4 overflow-hidden rounded-[18px] border border-white/10 bg-[#050b18]/80 p-3">
              <div
                id={READER_ID}
                className="mx-auto min-h-[260px] w-full max-w-[380px] overflow-hidden rounded-[14px]"
              />
              {!scanning && (
                <div className="mt-3 flex flex-col items-center justify-center gap-2 py-4 text-center text-sm text-[#a8b5ca]">
                  <QrCode size={36} className="text-[#22d3ee]/75" aria-hidden="true" />
                  <span>{starting ? 'Starting camera…' : 'Camera is paused.'}</span>
                </div>
              )}
            </div>

            {error && (
              <p role="alert" className="lms-alert mt-4">
                <span>{error}</span>
              </p>
            )}

            <div className="mt-4 flex flex-wrap gap-3">
              {!scanning ? (
                <button
                  type="button"
                  className="lms-button lms-primary"
                  disabled={starting}
                  onClick={startScanner}
                >
                  <Camera size={17} aria-hidden="true" />
                  {starting ? 'Starting…' : 'Start Camera'}
                </button>
              ) : (
                <button type="button" className="lms-button lms-danger" onClick={stopScanner}>
                  <CameraOff size={17} aria-hidden="true" />
                  Stop Camera
                </button>
              )}

              <button
                type="button"
                className="lms-button"
                disabled={starting}
                onClick={() => fileInputRef.current?.click()}
              >
                <ImageUp size={17} aria-hidden="true" />
                Upload QR Image
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={handleFileUpload}
              />
            </div>
          </section>

          <div className="grid content-start gap-5">
            <section className="lm-pay-section" aria-labelledby="result-heading">
              <h2 id="result-heading">
                <b>
                  <QrCode size={15} aria-hidden="true" />
                </b>
                Latest Scan Result
              </h2>

              {!result ? (
                <p className="mt-4 rounded-[14px] border border-dashed border-[#22d3ee]/30 bg-[#0a162a]/60 p-5 text-center text-sm text-[#a8b5ca]">
                  Scanned QR content will appear here.
                </p>
              ) : (
                <div className="mt-4 space-y-4">
                  <div className="rounded-[14px] border border-[#22d3ee]/30 bg-[#0a162a]/85 p-4">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#67e8f9]">
                      Scanned at {result.scannedAt}
                    </span>
                    <p className="mt-2 break-all text-base font-semibold text-[#f8fafc]">
                      {result.text}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      className="lms-button lms-primary"
                      onClick={() => handleCopy(result.text)}
                    >
                      {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
                      {copied ? 'Copied' : 'Copy'}
                    </button>

                    {result.url && (
                      <a
                        href={result.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="lms-button"
                      >
                        <ExternalLink size={16} aria-hidden="true" />
                        Open Link
                      </a>
                    )}

                    <button
                      type="button"
                      className="lms-button"
                      onClick={() => {
                        setResult(null)
                        setCopied(false)
                      }}
                    >
                      Clear
                    </button>
                  </div>
                </div>
              )}
            </section>

            {history.length > 0 && (
              <section className="lm-pay-section" aria-labelledby="history-heading">
                <div className="flex items-center justify-between gap-3">
                  <h2 id="history-heading">
                    <b>{history.length}</b>
                    Recent Scans
                  </h2>
                  <button
                    type="button"
                    className="lms-button"
                    onClick={() => setHistory([])}
                  >
                    <Trash2 size={15} aria-hidden="true" />
                    Clear
                  </button>
                </div>

                <ul className="mt-4 space-y-2">
                  {history.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-[13px] border border-white/10 bg-[#0a162a]/70 px-3.5 py-2.5"
                    >
                      <button
                        type="button"
                        className="min-w-0 flex-1 text-left"
                        onClick={() => {
                          setResult(item)
                          setCopied(false)
                        }}
                      >
                        <span className="block truncate text-sm font-medium text-[#f8fafc]">
                          {item.text}
                        </span>
                        <span className="block text-xs text-[#a8b5ca]">{item.scannedAt}</span>
                      </button>
                      <button
                        type="button"
                        className="lms-icon"
                        aria-label="Copy scanned value"
                        onClick={() => handleCopy(item.text)}
                      >
                        <Copy size={16} aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
