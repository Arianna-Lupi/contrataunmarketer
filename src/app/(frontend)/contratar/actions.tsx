'use server'

import config from '@payload-config'
import { getPayload } from 'payload'
import type { RequiredDataFromCollectionSlug } from 'payload'
import {
  validateRequiredText,
  validateEmailFormat,
  validateEspecialidadId,
  validatePhoneFormat,
  isHoneypotFilled,
  isSubmittedTooFast,
} from '@/lib/fieldValidators'
import { PRESUPUESTO_VALUES } from '@/lib/leadOptions'
import { getResendClient, getFromAddress, getNotificationRecipients } from '@/lib/resend'
import { LeadNotificationEmail } from '@/emails/LeadNotificationEmail'
import type { LeadFormState } from './form-state'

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
  //
  // WR-01: un bot que arma su propio POST puede omitir `renderedAt` por
  // completo. `formData.get('renderedAt')` devuelve `null` en ese caso, y
  // `Number(null) === 0` es un valor finito, por lo que `isSubmittedTooFast(0)`
  // evalúa `Date.now() - 0 < 2000` → siempre `false`, desactivando el guard.
  // Por eso el campo crudo se valida como string ANTES de convertirlo a
  // número: si está ausente, vacío o no es numérico, se trata como
  // sospechoso (rechazado), nunca como "ya pasó tiempo de sobra".
  const renderedAtRaw = formData.get('renderedAt')
  const renderedAt =
    typeof renderedAtRaw === 'string' && renderedAtRaw.trim().length > 0
      ? Number(renderedAtRaw)
      : NaN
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
  const { error: especialidadError, id: especialidadId } = validateEspecialidadId(
    especialidad,
    'La especialidad buscada',
  )
  if (especialidadError) errors.especialidad = especialidadError
  const descripcionNecesidadError = validateRequiredText(
    descripcionNecesidad,
    'La descripción de la necesidad',
  )
  if (descripcionNecesidadError) errors.descripcionNecesidad = descripcionNecesidadError
  const contactPhoneError =
    contactPhoneRaw.length > 0 ? validatePhoneFormat(contactPhoneRaw) : null
  if (contactPhoneError) errors.contactPhone = contactPhoneError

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
  // WR-03: `presupuestoEstimadoRaw` es un string arbitrario tomado de
  // `formData`; el `as` de abajo solo silencia TypeScript, no valida nada en
  // runtime. Se verifica explícitamente contra el set de valores válidos
  // (misma fuente de verdad que usan `Leads.ts` y `LeadForm.tsx`) y, si no
  // coincide, se omite el campo por completo en vez de confiar en el string
  // o dejar que `payload.create` reviente con un error genérico.
  if (
    presupuestoEstimadoRaw.length > 0 &&
    (PRESUPUESTO_VALUES as readonly string[]).includes(presupuestoEstimadoRaw)
  ) {
    data.presupuestoEstimado = presupuestoEstimadoRaw as RequiredDataFromCollectionSlug<'leads'>['presupuestoEstimado']
  }

  try {
    const payload = await getPayload({ config })
    const lead = await payload.create({ collection: 'leads', data })

    // NOTIF-01/02: try/catch anidado, completamente separado del catch de
    // creación de abajo — un fallo acá nunca debe tocar el
    // `return { status: 'success' }` final ni reutilizar el catch de
    // creación del lead (eso le mostraría al usuario un error genérico de
    // "no pudimos crear tu lead" cuando en realidad sí se creó).
    // getResendClient() se instancia recién acá adentro, nunca a nivel de
    // módulo, para que una RESEND_API_KEY faltante nunca pueda romper la
    // carga de este Server Action. Un throw dentro de este bloque queda
    // contenido por su propio catch, nunca llega al catch externo.
    try {
      const resend = getResendClient()
      const especialidadName =
        typeof lead.especialidad === 'object' && lead.especialidad !== null
          ? lead.especialidad.name
          : ''
      const adminUrl = `${process.env.SITE_URL ?? 'http://localhost:3000'}/admin/collections/leads/${lead.id}`
      const { data: emailData, error: emailError } = await resend.emails.send({
        from: getFromAddress(),
        to: getNotificationRecipients(),
        subject: `Nuevo lead: ${lead.companyName}`,
        react: (
          <LeadNotificationEmail
            companyName={lead.companyName}
            contactName={lead.contactName}
            contactEmail={lead.contactEmail}
            contactPhone={lead.contactPhone ?? undefined}
            especialidadName={especialidadName}
            descripcionNecesidad={lead.descripcionNecesidad}
            presupuestoEstimado={lead.presupuestoEstimado ?? undefined}
            adminUrl={adminUrl}
          />
        ),
      })
      if (emailError) {
        console.error('Error al enviar la notificación de lead por email.', emailError)
      } else {
        console.log('Notificación de lead enviada por email.', emailData?.id)
      }
    } catch (emailError) {
      console.error('Error al enviar la notificación de lead por email.', emailError)
    }
  } catch (error) {
    // WR-02: se loguea el error real (nunca el objeto `data`, que contiene
    // PII) para poder diagnosticar fallos en producción — antes se perdía
    // por completo con un `catch {}` que descartaba la excepción.
    console.error('Error al crear un lead desde /contratar.', error)
    return {
      status: 'error',
      message: 'Ocurrió un error al enviar tu solicitud. Intenta de nuevo en unos minutos.',
    }
  }

  return { status: 'success' }
}
