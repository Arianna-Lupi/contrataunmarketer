'use client'

import { useActionState, useRef } from 'react'

import { initialLeadFormState, submitLeadAction } from './actions'

type Especialidad = { id: string; name: string }

const PRESUPUESTO_OPTIONS = [
  { value: 'menos-500', label: 'Menos de $500 USD/mes' },
  { value: '500-1500', label: '$500 - $1,500 USD/mes' },
  { value: '1500-3000', label: '$1,500 - $3,000 USD/mes' },
  { value: '3000-6000', label: '$3,000 - $6,000 USD/mes' },
  { value: 'mas-6000', label: 'Más de $6,000 USD/mes' },
  { value: 'prefiero-conversarlo', label: 'Prefiero conversarlo con un especialista' },
]

export function LeadForm({ especialidades }: { especialidades: Especialidad[] }) {
  const [state, formAction, isPending] = useActionState(submitLeadAction, initialLeadFormState)
  const renderedAtRef = useRef(Date.now())

  if (state.status === 'success') {
    return (
      <div className="lead-card lead-success">
        <h2>¡Listo! Ya tenemos tu solicitud.</h2>
        <p>
          Un especialista de nuestro equipo revisará tu perfil y te contactará en menos de 24
          horas para afinar los detalles. Mientras tanto, puedes seguir explorando el sitio.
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

      <div className="form-row">
        <div className="form-group">
          <label className="form-label" htmlFor="companyName">
            Nombre de empresa
          </label>
          <input
            className="form-input"
            id="companyName"
            type="text"
            name="companyName"
            required
          />
          {state.errors?.companyName && (
            <p className="form-error">{state.errors.companyName}</p>
          )}
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="contactName">
            Nombre de contacto
          </label>
          <input className="form-input" id="contactName" type="text" name="contactName" required />
          {state.errors?.contactName && (
            <p className="form-error">{state.errors.contactName}</p>
          )}
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label" htmlFor="contactEmail">
            Email de contacto
          </label>
          <input
            className="form-input"
            id="contactEmail"
            type="email"
            name="contactEmail"
            required
          />
          {state.errors?.contactEmail && (
            <p className="form-error">{state.errors.contactEmail}</p>
          )}
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="contactPhone">
            Teléfono de contacto (opcional)
          </label>
          <input className="form-input" id="contactPhone" type="tel" name="contactPhone" />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="especialidad">
          Especialidad buscada
        </label>
        <select className="form-select" id="especialidad" name="especialidad" required>
          <option value="">Selecciona una especialidad</option>
          {especialidades.map((e) => (
            <option key={e.id} value={e.id}>
              {e.name}
            </option>
          ))}
        </select>
        {state.errors?.especialidad && (
          <p className="form-error">{state.errors.especialidad}</p>
        )}
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="descripcionNecesidad">
          Descripción de la necesidad
        </label>
        <textarea
          className="form-textarea"
          id="descripcionNecesidad"
          name="descripcionNecesidad"
          required
          rows={5}
          placeholder="Describe el reto o proyecto que tienes en mente."
        />
        {state.errors?.descripcionNecesidad && (
          <p className="form-error">{state.errors.descripcionNecesidad}</p>
        )}
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="presupuestoEstimado">
          Presupuesto estimado
        </label>
        <select className="form-select" id="presupuestoEstimado" name="presupuestoEstimado">
          <option value="">Prefiero no decir</option>
          {PRESUPUESTO_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      {state.status === 'error' && state.message && (
        <p className="form-submit-error">{state.message}</p>
      )}

      <button type="submit" className="btn btn-solid btn-lg" disabled={isPending}>
        {isPending ? 'Enviando...' : 'Enviar solicitud'}
      </button>
    </form>
  )
}
