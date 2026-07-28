/**
 * Validadores de campo reutilizables para Globals/Collections de Payload.
 * Ver REVIEW.md WR-06: los campos `href` deben rechazar valores no seguros
 * (p. ej. `javascript:alert(1)`) y aceptar solo rutas relativas, anclas o URLs http(s).
 */
export function validateHref(value: unknown): true | string {
  if (value === undefined || value === null || value === '') return true
  if (typeof value !== 'string') {
    return 'Debe ser una ruta relativa, ancla (#) o URL http(s).'
  }
  return /^(\/|#|https?:\/\/)/.test(value)
    ? true
    : 'Debe ser una ruta relativa, ancla (#) o URL http(s).'
}
