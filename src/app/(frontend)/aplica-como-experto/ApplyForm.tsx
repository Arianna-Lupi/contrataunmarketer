'use client'

import { useActionState, useRef } from 'react'

import { initialAplicacionFormState, submitAplicacionAction } from './actions'

type Especialidad = { id: string; name: string }

export function ApplyForm({ especialidades }: { especialidades: Especialidad[] }) {
  const [state, formAction, isPending] = useActionState(
    submitAplicacionAction,
    initialAplicacionFormState,
  )
  const renderedAtRef = useRef(Date.now())

  if (state.status === 'success') {
    return (
      <div className="lead-card lead-success">
        <h2>¡Listo! Ya tenemos tu aplicación.</h2>
        <p>
          Nuestro equipo revisa cada aplicación manualmente. Si tu perfil encaja con lo que
          estamos buscando, te contactaremos para sumarte a la base de talento.
        </p>
      </div>
    )
  }

  return (
    <form action={formAction} className="lead-form">
      <div className="form-honeypot" aria-hidden="true">
        <label htmlFor="website-hp">No completar este campo</label>
        <input id="website-hp" type="text" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <input type="hidden" name="renderedAt" value={renderedAtRef.current} />

      <div className="form-group">
        <label className="form-label" htmlFor="nombre">
          Nombre
        </label>
        <input className="form-input" id="nombre" type="text" name="nombre" required />
        {state.errors?.nombre && <p className="form-error">{state.errors.nombre}</p>}
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="especialidad">
          Especialidad
        </label>
        <select className="form-select" id="especialidad" name="especialidad" required>
          <option value="">Selecciona tu especialidad</option>
          {especialidades.map((e) => (
            <option key={e.id} value={e.id}>
              {e.name}
            </option>
          ))}
        </select>
        {state.errors?.especialidad && <p className="form-error">{state.errors.especialidad}</p>}
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="email">
          Email
        </label>
        <input className="form-input" id="email" type="email" name="email" required />
        {state.errors?.email && <p className="form-error">{state.errors.email}</p>}
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="portfolioUrl">
          Portfolio o LinkedIn
        </label>
        <input
          className="form-input"
          id="portfolioUrl"
          type="url"
          name="portfolioUrl"
          placeholder="https://"
          required
        />
        {state.errors?.portfolioUrl && <p className="form-error">{state.errors.portfolioUrl}</p>}
      </div>

      {state.status === 'error' && state.message && (
        <p className="form-submit-error">{state.message}</p>
      )}

      <button type="submit" className="btn btn-solid btn-lg" disabled={isPending}>
        {isPending ? 'Enviando...' : 'Enviar aplicación'}
      </button>
    </form>
  )
}
