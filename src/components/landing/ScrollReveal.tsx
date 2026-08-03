'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Fase 7 (ANIM-01): wrapper mínimo de scroll-reveal. Solo renderiza
 * `children` — nunca importa un componente de sección — para que cada
 * sección siga siendo un Server Component pasado desde page.tsx. Sin JS,
 * la clase `reveal-js` nunca se agrega (queda solo `reveal`), así el
 * contenido es visible de inmediato incluso si el script no carga.
 */
export function ScrollReveal({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [hydrated, setHydrated] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    setHydrated(true)
    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.unobserve(el)
        }
      },
      { threshold: 0.15 },
    )
    observer.observe(el)

    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} className={`reveal ${hydrated ? 'reveal-js' : ''} ${visible ? 'is-visible' : ''}`}>
      {children}
    </div>
  )
}
