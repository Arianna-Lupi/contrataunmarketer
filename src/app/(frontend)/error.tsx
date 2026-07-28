'use client'

import { useEffect } from 'react'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main>
      <section>
        <div
          className="shell section"
          style={{ textAlign: 'center', paddingTop: 160, paddingBottom: 160 }}
        >
          <h2 className="section-title">Algo salió mal.</h2>
          <p className="section-sub" style={{ margin: '0 auto 32px' }}>
            Tuvimos un problema al cargar esta página. Ya estamos al tanto — inténtalo de nuevo en
            unos minutos.
          </p>
          <button type="button" onClick={() => reset()} className="btn btn-solid">
            Reintentar
          </button>
        </div>
      </section>
    </main>
  )
}
