import { Resend } from 'resend'

/**
 * Fase 6 (NOTIF-01..04): cliente de Resend perezoso. Ninguna de estas
 * funciones lee `process.env` a nivel de módulo — todas lo hacen recién al
 * invocarse, dentro del try/catch de envío en `actions.tsx`, para que una
 * RESEND_API_KEY faltante o inválida nunca pueda romper la carga del módulo.
 */
export function getResendClient(): Resend {
  return new Resend(process.env.RESEND_API_KEY)
}

export function getFromAddress(): string {
  return process.env.RESEND_FROM_EMAIL ?? 'onboarding@resend.dev'
}

export function getNotificationRecipients(): string[] {
  return (process.env.RESEND_NOTIFICATION_TO ?? '')
    .split(',')
    .map((email) => email.trim())
    .filter((email) => email.length > 0)
}
