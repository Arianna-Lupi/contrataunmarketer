'use server'

import config from '@payload-config'
import { getPayload } from 'payload'
import type { RequiredDataFromCollectionSlug } from 'payload'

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
  const honeypot = formData.get('website')
  if (typeof honeypot === 'string' && honeypot.trim().length > 0) {
    return { status: 'success' }
  }

  const companyName = String(formData.get('companyName') ?? '').trim()
  const contactName = String(formData.get('contactName') ?? '').trim()
  const contactEmail = String(formData.get('contactEmail') ?? '').trim()
  const especialidad = String(formData.get('especialidad') ?? '').trim()
  const descripcionNecesidad = String(formData.get('descripcionNecesidad') ?? '').trim()
  const contactPhoneRaw = String(formData.get('contactPhone') ?? '').trim()
  const presupuestoEstimadoRaw = String(formData.get('presupuestoEstimado') ?? '').trim()

  const errors: Record<string, string> = {}
  if (companyName.length === 0) errors.companyName = 'El nombre de empresa es un campo obligatorio.'
  if (contactName.length === 0) errors.contactName = 'El nombre de contacto es un campo obligatorio.'
  if (contactEmail.length === 0) {
    errors.contactEmail = 'El email de contacto es un campo obligatorio.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
    errors.contactEmail = 'Ingresa un email válido.'
  }
  const especialidadId = Number(especialidad)
  if (especialidad.length === 0 || !Number.isInteger(especialidadId)) {
    errors.especialidad = 'La especialidad buscada es un campo obligatorio.'
  }
  if (descripcionNecesidad.length === 0) {
    errors.descripcionNecesidad = 'La descripción de la necesidad es un campo obligatorio.'
  }

  if (Object.keys(errors).length > 0) {
    return { status: 'error', errors }
  }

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
