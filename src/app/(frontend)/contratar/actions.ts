'use server'

import config from '@payload-config'
import { getPayload } from 'payload'
import type { RequiredDataFromCollectionSlug } from 'payload'
import {
  validateRequiredText,
  validateEmailFormat,
  isHoneypotFilled,
  isSubmittedTooFast,
} from '@/lib/fieldValidators'

export type LeadFormState = {
  status: 'idle' | 'success' | 'error'
  errors?: Record<string, string>
  message?: string
}

export const initialLeadFormState: LeadFormState = { status: 'idle' }

export async function submitLeadAction(
  prevState: LeadFormState,
  formData: FormData,
): Promise<LeadFormState> {
  // Honeypot: si el campo oculto "website" viene con cualquier valor, se le
  // hace creer al bot que funcionó, sin persistir nada.
  if (isHoneypotFilled(formData.get('website'))) {
    return { status: 'success' }
  }

  // Guardia de tiempo: bots que autocompletan y envían al instante. Se evalúa
  // antes de validar el resto de los campos para no perder tiempo con un
  // envío que ya se sabe descartable.
  const renderedAt = Number(formData.get('renderedAt'))
  if (!Number.isFinite(renderedAt) || isSubmittedTooFast(renderedAt)) {
    return { status: 'error', message: 'No pudimos procesar tu solicitud, intenta de nuevo.' }
  }

  const companyName = String(formData.get('companyName') ?? '').trim()
  const contactName = String(formData.get('contactName') ?? '').trim()
  const contactEmail = String(formData.get('contactEmail') ?? '').trim()
  const especialidad = String(formData.get('especialidad') ?? '').trim()
  const descripcionNecesidad = String(formData.get('descripcionNecesidad') ?? '').trim()
  const contactPhoneRaw = String(formData.get('contactPhone') ?? '').trim()
  const presupuestoEstimadoRaw = String(formData.get('presupuestoEstimado') ?? '').trim()

  const errors: Record<string, string> = {}
  const companyNameError = validateRequiredText(companyName, 'El nombre de empresa')
  if (companyNameError) errors.companyName = companyNameError
  const contactNameError = validateRequiredText(contactName, 'El nombre de contacto')
  if (contactNameError) errors.contactName = contactNameError
  const contactEmailError = validateEmailFormat(contactEmail)
  if (contactEmailError) errors.contactEmail = contactEmailError
  const especialidadError = validateRequiredText(especialidad, 'La especialidad buscada')
  if (especialidadError) {
    errors.especialidad = especialidadError
  } else if (!Number.isInteger(Number(especialidad))) {
    errors.especialidad = 'La especialidad buscada es un campo obligatorio.'
  }
  const descripcionNecesidadError = validateRequiredText(
    descripcionNecesidad,
    'La descripción de la necesidad',
  )
  if (descripcionNecesidadError) errors.descripcionNecesidad = descripcionNecesidadError

  if (Object.keys(errors).length > 0) {
    return { status: 'error', errors }
  }

  const especialidadId = Number(especialidad)

  const data: RequiredDataFromCollectionSlug<'leads'> = {
    companyName,
    contactName,
    contactEmail,
    especialidad: especialidadId,
    descripcionNecesidad,
    // Hardcodeado server-side, nunca leído de formData — un cliente no puede
    // forzar otro estado inicial al crear su propio lead.
    status: 'nuevo',
  }
  if (contactPhoneRaw.length > 0) data.contactPhone = contactPhoneRaw
  if (presupuestoEstimadoRaw.length > 0) {
    data.presupuestoEstimado = presupuestoEstimadoRaw as RequiredDataFromCollectionSlug<'leads'>['presupuestoEstimado']
  }

  try {
    const payload = await getPayload({ config })
    await payload.create({ collection: 'leads', data })
  } catch {
    console.error('Error al crear un lead desde /contratar.')
    return {
      status: 'error',
      message: 'Ocurrió un error al enviar tu solicitud. Intenta de nuevo en unos minutos.',
    }
  }

  return { status: 'success' }
}
