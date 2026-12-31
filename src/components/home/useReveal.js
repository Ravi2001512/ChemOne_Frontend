import { useEffect, useState } from 'react'

export function inView(target, onStart, { margin = '0px', amount = 0 } = {}) {
  if (typeof window === 'undefined' || !window.IntersectionObserver) return () => {}
  const elements = typeof target === 'string'
    ? [...document.querySelectorAll(target)]
    : [target].filter(Boolean)
  if (!elements.length) return () => {}

  const cleanups = new WeakMap()
  const observer = new IntersectionObserver(
    entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const cleanup = onStart(entry.target, entry)
          if (typeof cleanup === 'function') cleanups.set(entry.target, cleanup)
        } else {
          const cleanup = cleanups.get(entry.target)
          if (cleanup) {
            cleanup()
            cleanups.delete(entry.target)
          }
        }
      }
    },
    { rootMargin: margin, threshold: amount }
  )

  for (const el of elements) observer.observe(el)
  return () => {
    observer.disconnect()
    for (const el of elements) {
      const cleanup = cleanups.get(el)
      if (cleanup) cleanup()
    }
  }
}

export function useInView(ref, { once = false, margin = '0px', amount = 0 } = {}) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element || typeof window === 'undefined' || !window.IntersectionObserver) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          if (once) observer.unobserve(element)
        } else if (!once) {
          setVisible(false)
        }
      },
      { rootMargin: margin, threshold: amount }
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref, once, margin, amount])

  return visible
}
