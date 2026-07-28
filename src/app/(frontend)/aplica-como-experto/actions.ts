'use server'

import config from '@payload-config'
import { getPayload } from 'payload'
import type { RequiredDataFromCollectionSlug } from 'payload'
import {
  validateRequiredText,
  validateEmailFormat,
  validateUrlFormat,
  isHoneypotFilled,
  isSubmittedTooFast,
} from '@/lib/fieldValidators'

export type AplicacionFormState = {
  status: 'idle' | 'success' | 'error'
  errors?: Record<string, string>
  message?: string
}

export const initialAplicacionFormState: AplicacionFormState = { status: 'idle' }

export async function submitAplicacionAction(
  prevState: AplicacionFormState,
  formData: FormData,
): Promise<AplicacionFormState> {
  // Honeypot: si el campo oculto "website" viene con cualquier valor, se le
  // hace creer al bot que funcionó, sin persistir nada.
  if (isHoneypotFilled(formData.get('website'))) {
    return { status: 'success' }
  }

  // Guardia de tiempo (mismo patrón exacto que /contratar, Fase 3): el campo
  // crudo se valida como string ANTES de convertirlo a número, para que un
  // POST que omita `renderedAt` por completo se trate como sospechoso
  // (rechazado), nunca como "ya pasó tiempo de sobra".
  const renderedAtRaw = formData.get('renderedAt')
  const renderedAt =
    typeof renderedAtRaw === 'string' && renderedAtRaw.trim().length > 0
      ? Number(renderedAtRaw)
      : NaN
  if (!Number.isFinite(renderedAt) || isSubmittedTooFast(renderedAt)) {
    return { status: 'error', message: 'No pudimos procesar tu aplicación, intenta de nuevo.' }
  }

  const nombre = String(formData.get('nombre') ?? '').trim()
  const especialidad = String(formData.get('especialidad') ?? '').trim()
  const email = String(formData.get('email') ?? '').trim()
  const portfolioUrl = String(formData.get('portfolioUrl') ?? '').trim()

  const errors: Record<string, string> = {}
  const nombreError = validateRequiredText(nombre, 'El nombre')
  if (nombreError) errors.nombre = nombreError
  const especialidadError = validateRequiredText(especialidad, 'La especialidad')
  if (especialidadError) {
    errors.especialidad = especialidadError
  } else if (!Number.isInteger(Number(especialidad))) {
    errors.especialidad = 'La especialidad es un campo obligatorio.'
  }
  const emailError = validateEmailFormat(email)
  if (emailError) errors.email = emailError
  const portfolioUrlError = validateUrlFormat(portfolioUrl)
  if (portfolioUrlError) errors.portfolioUrl = portfolioUrlError

  if (Object.keys(errors).length > 0) {
    return { status: 'error', errors }
  }

  const data: RequiredDataFromCollectionSlug<'aplicaciones-especialista'> = {
    nombre,
    especialidad: Number(especialidad),
    email,
    portfolioUrl,
    // Hardcodeado server-side, nunca leído de formData — un cliente no puede
    // forzar otro estado inicial al crear su propia aplicación.
    status: 'nueva',
  }

  try {
    const payload = await getPayload({ config })
    await payload.create({ collection: 'aplicaciones-especialista', data })
  } catch (error) {
    // Se loguea el error real (nunca el objeto `data`, que contiene PII del
    // aplicante) para poder diagnosticar fallos en producción.
    console.error('Error al crear una aplicación desde /aplica-como-experto.', error)
    return {
      status: 'error',
      message: 'Ocurrió un error al enviar tu aplicación. Intenta de nuevo en unos minutos.',
    }
  }

  return { status: 'success' }
}
